import express from 'express';
import { createCanvas } from '@napi-rs/canvas';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// 解析 hex 顏色字串為 RGB 格式
function parseColor(color, defaultColor = '#cccccc') {
  if (!color) return defaultColor;
  // 移除 # 符號
  color = color.replace('#', '');
  // 如果是 3 位數，擴展為 6 位數
  if (color.length === 3) {
    color = color.split('').map(c => c + c).join('');
  }
  return '#' + color;
}

// 生成圖片（使用 Canvas，支援中文）
function generateImage(width, height, text, textColor, bgColor) {
  // 建立 Canvas
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // 設定背景顏色
  ctx.fillStyle = parseColor(bgColor, '#cccccc');
  ctx.fillRect(0, 0, width, height);

  // 準備文字
  const displayText = text || `${width} × ${height}`;
  
  // 計算字體大小（根據圖片尺寸動態調整）
  const fontSize = Math.max(16, Math.min(width, height) / 8);
  
  // 設定文字樣式（使用系統字體，支援中文）
  ctx.fillStyle = parseColor(textColor, '#666666');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  // 嘗試多種字體，確保中文能正確顯示
  // 優先使用系統中可用的中文字體
  const fontFamilies = [
    'WenQuanYi Micro Hei',
    'WenQuanYi Zen Hei',
    'Noto Sans CJK SC',
    'Source Han Sans CN',
    'SimHei',
    'SimSun',
    'Microsoft YaHei',
    'DejaVu Sans',
    'Arial Unicode MS',
    'sans-serif'
  ];
  
  // 使用第一個可用的字體（Canvas 會自動選擇）
  ctx.font = `bold ${fontSize}px ${fontFamilies.join(', ')}`;
  ctx.fillText(displayText, width / 2, height / 2);

  return canvas.toBuffer('image/png');
}

// 根路徑 - 教學頁面
app.get('/', (req, res) => {
  try {
    const html = readFileSync(join(__dirname, 'index.html'), 'utf-8');
    res.send(html);
  } catch (error) {
    console.error('Error reading index.html:', error);
    res.status(500).send('Error loading page');
  }
});

// 處理 favicon 請求（避免被 :dimensions 路由匹配）
app.get('/favicon.ico', (req, res) => {
  res.status(204).end(); // 204 No Content
});

// 圖片生成路徑
app.get('/:dimensions', async (req, res) => {
  const { dimensions } = req.params;
  console.log('完整 URL:', req.url);  
  const { text, color, bg } = req.query;
  if (text) {
    try {
      const decodedText = decodeURIComponent(text);
      console.log('text (解碼後):', decodedText);
    } catch (e) {
      console.log('text (原始):', text);
    }
  }
  console.log('color:', color);
  console.log('bg:', bg);
  console.log('---');

  // 解析尺寸
  const match = dimensions.match(/^(\d+)x(\d+)$/i);
  if (!match) {
    return res.status(400).send('Invalid dimensions format. Use: widthxheight (e.g., 800x600)');
  }

  const width = parseInt(match[1], 10);
  const height = parseInt(match[2], 10);

  // 驗證尺寸範圍
  if (width < 1 || width > 10000 || height < 1 || height > 10000) {
    return res.status(400).send('Dimensions must be between 1 and 10000');
  }

  try {
    const imageBuffer = generateImage(width, height, text, color, bg);
    res.set('Content-Type', 'image/png');
    res.set('Cache-Control', 'public, max-age=31536000'); // 快取一年
    res.send(imageBuffer);
  } catch (error) {
    console.error('Error generating image:', error);
    res.status(500).send('Error generating image');
  }
});

app.listen(PORT, () => {
  console.log(`FakePic server running on http://localhost:${PORT}`);
});

