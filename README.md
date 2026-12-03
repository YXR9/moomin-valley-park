# Moominvalley Park 3D — 嚕嚕米主題公園沉浸式漫遊

以日本 **metsä / Moominvalley Park** 真實園區地圖為藍本打造的 **3D 繪本風第一人稱漫遊網頁**，採用全端 **Next.js (App Router)** 單體架構，搭配 **React Three Fiber**、**Zustand**、**Prisma + PostgreSQL** 與 **Auth.js (Google OAuth)**。

## 核心功能

- **3D 繪本風第一人稱步行**：`WASD` / 方向鍵步行（`Shift` 快步）、滑鼠拖曳或雙擊鎖定視角、自然步伐起伏與平滑 2D 碰撞邊界。
- **11 座經典園區地標**：依地圖真實比例還原書本大門、嚕嚕米之家、湖畔沐浴小屋、艾瑪劇院、KOKEMUS 展覽館、小不點遊樂屋、飛行鬼滑索、孤獨山天文台、湖畔燈塔、史力奇帳篷與梅薩村北歐市集。
- **右下角嚕嚕米動態定位小地圖**：以可愛嚕嚕米頭像 + 即時視角方向扇形顯示玩家位置，支援點擊放大全區地圖 (`M`) 與快速前往地標。
- **訪客模式 & Google 登入雲端續玩**：
  - 未登入訪客自動暫存於 `localStorage`。
  - 登入 Google 帳號後將最後座標與探索進度寫入 PostgreSQL，重新登入時可選擇回到上次雲端位置或覆蓋。
- **沉浸式細節與行動端適配**：探索手札印章蒐集、Web Audio 森林微風/鳥鳴/腳步聲、手機虛擬搖桿與滑動轉視角。

## 啟用 Google 登入

在部署環境（例如 Dokploy）設定以下環境變數後重新部署即可啟用 Google OAuth：

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- Google Cloud Console 授權重新導向 URI：`https://<你的網域>/api/auth/callback/google`
