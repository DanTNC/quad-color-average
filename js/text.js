/**
 * Every message the scripts show, in one place. Written for elementary-school
 * readers: short sentences, everyday words (框框 = the quadrilateral,
 * 圓點 = a corner handle, 小方格 = a pixel).
 * The static page text lives in index.html.
 */
export const TEXT = {
  copy: '複製',
  copied: '已複製！',
  copyLabel: (label) => `複製 ${label}`,
  copyFailed: '複製失敗了，請自己把文字選起來再複製。',

  notImage: '這個檔案不是圖片喔！請換一張照片或圖畫。',
  cannotOpen: (name) => `打不開「${name}」，換一張圖片試試看。`,
  noCanvas: '這個瀏覽器沒辦法讀圖片，換一個瀏覽器試試看。',
  loaded: (name, shrunk) =>
    `「${name}」放好了${shrunk ? '（圖片很大，會先縮小一點再算）' : ''}！` +
    '拉動圓點把想要的地方圈起來，再按「算出顏色！」。',

  stale: '你移動了框框，再按一次「算出顏色！」看看新的顏色吧。',
  noArea: '框框被壓扁了，把圓點拉開一點吧！',
  tooSmall: '框框太小了，把它拉大一點吧！',
  allClear: '框框裡全部都是透明的，沒有顏色可以算喔。',
  readFailed: '這個瀏覽器讀不到圖片的顏色，換一個瀏覽器試試看。',

  resultMeta: (pixels, realLight, alpha) =>
    `框框裡有 ${pixels.toLocaleString()} 個小方格（像素），把它們的顏色混在一起就是這個顏色` +
    (realLight ? '（用真實亮度混色）' : '') +
    '。' +
    (alpha < 1 ? `有些地方是透明的，平均起來大約 ${Math.round(alpha * 100)}% 不透明。` : ''),

  cornerTitle: (n, x, y) => `第 ${n} 個圓點（${x}, ${y}）`,

  percent: (share) => (share === null ? '—' : `${(share * 100).toFixed(1)}%`),

  lightness: {
    combinedDivisor: '（因為 3 × 255 = 765）',
    levels: {
      veryDark: '很暗',
      dark: '有點暗',
      medium: '不暗也不亮',
      light: '有點亮',
      veryLight: '很亮！',
    },
  },

  green: {
    cannotDivide: '全黑沒有光，0 不能當除數，所以算不出來',
    levels: {
      none: '全黑，沒有光可以比',
      low: '不太綠（紅光或藍光比較多）',
      even: '普通（三種光差不多）',
      some: '有一點綠',
      high: '很綠',
      super: '超級綠！',
    },
  },
};
