import { useEffect } from 'react';

const FONTS = [
  {
    name: 'LXGW WenKai Mono TC',
    family: '"LXGW WenKai Mono TC", monospace',
    url: 'https://fonts.googleapis.com/css2?family=LXGW+WenKai+Mono+TC:wght@300;400;700&display=swap',
    note: '文學手寫感、等寬、適合敘事',
  },
  {
    name: 'Noto Sans TC',
    family: '"Noto Sans TC", sans-serif',
    url: 'https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@300;400;700&display=swap',
    note: '乾淨現代、Google 標準黑體',
  },
  {
    name: 'Noto Serif TC',
    family: '"Noto Serif TC", serif',
    url: 'https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@300;400;700&display=swap',
    note: '文雅宋體、適合品牌調性',
  },
];

const COPIES = [
  {
    title: 'Video 1 — 同樣的 3 套訓練',
    lines: [
      '我做同樣的 3 套訓練',
      '已經好幾個月了。',
      '',
      '同樣的動作。',
      '同樣的順序。',
      '同樣的效果。',
      '',
      '所以我跟我的 AI 教練說：',
      '「給我來點不一樣的。」',
      '',
      '它組了一套我從沒做過的訓練。',
      '花了 10 秒。',
      '',
      '每次都是新的。',
    ],
  },
  {
    title: 'Video 2 — 請不起教練',
    lines: [
      '私人教練一小時 $60。',
      '',
      'YouTube 給你的是',
      '陌生人的隨機影片。',
      '',
      '如果你有一個教練：',
      '',
      '記得你的舊傷。',
      '知道你有什麼器材。',
      '幫你安排整週課表。',
      '',
      '而且免費。',
    ],
  },
  {
    title: 'Video 3 — 跳過腿日',
    lines: [
      '你知道應該多練腿。',
      '',
      '但你不知道該做什麼。',
      '',
      '所以你沒做。',
      '',
      '你的 AI 教練不會放過這件事。',
      '',
      '「我一直跳過腿日。」',
      '「我知道。我一直在算。」',
      '',
      '15 分鐘後',
      '我走不到冰箱。',
      '',
      '我從沒感覺這麼活著過。',
      '也從沒這麼坐不下去過。',
    ],
  },
  {
    title: 'Video 4 — 居家健身',
    lines: [
      '我的居家健身房：',
      '一張瑜珈墊。兩個啞鈴。',
      '',
      '我跟教練說了。一次。',
      '',
      '從此每次訓練',
      '都剛好用我有的器材。',
      '',
      '沒有槓鈴動作。',
      '沒有纜繩機。',
      '沒有藉口。',
      '',
      '就是一個有用的計畫。',
    ],
  },
];

const WEIGHTS = [
  { label: 'Light (300)', weight: 300 },
  { label: 'Regular (400)', weight: 400 },
  { label: 'Bold (700)', weight: 700 },
];

export default function ChineseFontProto() {
  useEffect(() => {
    FONTS.forEach((f) => {
      if (!document.querySelector(`link[href="${f.url}"]`)) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = f.url;
        document.head.appendChild(link);
      }
    });
  }, []);

  return (
    <div style={{ background: '#0a0a0a', minHeight: '100vh', padding: '40px 20px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <h1
          style={{
            color: '#fff',
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: 36,
            fontWeight: 300,
            marginBottom: 8,
          }}
        >
          Chinese Font Comparison
        </h1>
        <p style={{ color: '#888', fontFamily: 'Outfit, sans-serif', fontSize: 14, marginBottom: 48 }}>
          Text-based promo video · 繁體中文字體比較 · 9:16 vertical
        </p>

        {COPIES.map((copy, ci) => (
          <div key={ci} style={{ marginBottom: 80 }}>
            <h2
              style={{
                color: '#C04A35',
                fontFamily: 'Outfit, sans-serif',
                fontSize: 18,
                fontWeight: 500,
                marginBottom: 24,
                borderBottom: '1px solid #222',
                paddingBottom: 12,
              }}
            >
              {copy.title}
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
              {FONTS.map((font, fi) => (
                <div key={fi}>
                  <div
                    style={{
                      color: '#aaa',
                      fontFamily: 'Outfit, sans-serif',
                      fontSize: 13,
                      marginBottom: 4,
                      fontWeight: 500,
                    }}
                  >
                    {font.name}
                  </div>
                  <div
                    style={{
                      color: '#666',
                      fontFamily: 'Outfit, sans-serif',
                      fontSize: 11,
                      marginBottom: 16,
                    }}
                  >
                    {font.note}
                  </div>

                  {/* Phone mockup */}
                  <div
                    style={{
                      background: '#000',
                      borderRadius: 24,
                      border: '2px solid #333',
                      padding: '48px 24px',
                      aspectRatio: '9/16',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      alignItems: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    {copy.lines.map((line, li) =>
                      line === '' ? (
                        <div key={li} style={{ height: 16 }} />
                      ) : (
                        <div
                          key={li}
                          style={{
                            color: '#fff',
                            fontFamily: font.family,
                            fontSize: line.startsWith('「') || line.startsWith('「') ? 16 : 14,
                            fontWeight: line.length < 10 && !line.startsWith('「') ? 700 : 400,
                            lineHeight: 1.8,
                            textAlign: 'center',
                            padding: '0 8px',
                          }}
                        >
                          {line}
                        </div>
                      ),
                    )}

                    <div style={{ marginTop: 32, textAlign: 'center' }}>
                      <div
                        style={{
                          color: '#C04A35',
                          fontFamily: 'Cormorant Garamond, serif',
                          fontSize: 16,
                          fontWeight: 600,
                        }}
                      >
                        promptfit.coach
                      </div>
                      <div
                        style={{
                          color: '#888',
                          fontFamily: font.family,
                          fontSize: 10,
                          marginTop: 4,
                          letterSpacing: 1,
                        }}
                      >
                        你的免費 AI 私人教練
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Weight comparison for first copy only */}
            {ci === 0 && (
              <div style={{ marginTop: 32 }}>
                <h3
                  style={{
                    color: '#888',
                    fontFamily: 'Outfit, sans-serif',
                    fontSize: 14,
                    marginBottom: 16,
                  }}
                >
                  Weight comparison — 「每次都是新的。」
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
                  {FONTS.map((font, fi) => (
                    <div key={fi}>
                      {WEIGHTS.map((w) => (
                        <div
                          key={w.weight}
                          style={{
                            display: 'flex',
                            alignItems: 'baseline',
                            gap: 12,
                            marginBottom: 8,
                          }}
                        >
                          <span
                            style={{
                              color: '#555',
                              fontFamily: 'Outfit, sans-serif',
                              fontSize: 11,
                              minWidth: 80,
                            }}
                          >
                            {w.label}
                          </span>
                          <span
                            style={{
                              color: '#fff',
                              fontFamily: font.family,
                              fontSize: 20,
                              fontWeight: w.weight,
                            }}
                          >
                            每次都是新的。
                          </span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
