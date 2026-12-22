// 翻译代理：把请求转发给 MyMemory 免费翻译接口
// 可选环境变量 MYMEMORY_EMAIL：填一个邮箱，免费额度从每天约 5,000 字提高到约 50,000 字
const PAIRS = new Set(['zh-CN|ja', 'ja|zh-CN']);

function chunks(text, maxBytes = 450) {
  const parts = text.match(/[^。！？!?.\n]+[。！？!?.\n]*/g) || [text];
  const out = [];
  let cur = '';
  const size = s => Buffer.byteLength(s, 'utf8');
  for (const p of parts) {
    if (size(cur + p) <= maxBytes) { cur += p; continue; }
    if (cur) out.push(cur);
    cur = '';
    // 单句过长：按字符硬切
    let piece = '';
    for (const ch of p) {
      if (size(piece + ch) > maxBytes) { out.push(piece); piece = ''; }
      piece += ch;
    }
    cur = piece;
  }
  if (cur) out.push(cur);
  return out.filter(s => s.trim());
}

module.exports = async (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 3000);
  const langpair = String(req.query.langpair || '');
  if (!q || !PAIRS.has(langpair)) {
    return res.status(400).json({ error: '请求参数不正确' });
  }
  try {
    const results = [];
    for (const part of chunks(q)) {
      const params = new URLSearchParams({ q: part, langpair });
      if (process.env.MYMEMORY_EMAIL) params.set('de', process.env.MYMEMORY_EMAIL);
      const r = await fetch('https://api.mymemory.translated.net/get?' + params);
      const j = await r.json();
      const t = j && j.responseData && j.responseData.translatedText;
      if (!t || /MYMEMORY WARNING/i.test(t) || Number(j.responseStatus) === 429) {
        return res.status(429).json({ error: '今天的免费翻译额度用完了，明天再试。' });
      }
      if (Number(j.responseStatus) !== 200) {
        return res.status(502).json({ error: '翻译服务暂时不可用，请稍后再试。' });
      }
      results.push(t);
    }
    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate');
    return res.status(200).json({ text: results.join(langpair.endsWith('|ja') ? '' : '') });
  } catch (e) {
    return res.status(502).json({ error: '翻译服务暂时不可用，请稍后再试。' });
  }
};
