# FakePic

類似 fakeimg.pl 的假圖片生成器，使用 Node.js 實作。

## 功能

- 透過 URL 路徑指定圖片尺寸：`/800x600`
- 支援查詢參數自訂：
  - `text`: 顯示文字（預設為尺寸）
  - `color`: 文字顏色（hex 格式）
  - `bg`: 背景顏色（hex 格式）

## 安裝

```bash
npm install
```

## 執行

```bash
npm start
```

或開發模式（自動重啟）：

```bash
npm run dev
```

## 使用範例

- 基本：`http://localhost:3000/800x600`
- 自訂文字：`http://localhost:3000/400x300?text=測試`
- 自訂顏色：`http://localhost:3000/500x400?text=Hello&color=ffffff&bg=ff6b6b`

## 技術棧

- Node.js v24.11.1
- Express.js
- Canvas

