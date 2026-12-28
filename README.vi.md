# Service Blueprint Brainstorm Skill

[![Version](https://img.shields.io/badge/version-v1.3.0)](https://github.com/QuangHo0911/service-blueprint-brainstorm/releases/tag/v1.2.0) <!-- x-release-please-version -->
[![License: MIT](https://img.shields.io/badge/license-MIT-16a34a)](./LICENSE)
[![Platforms](https://img.shields.io/badge/t%C6%B0%C6%A1ng%20th%C3%ADch-Claude%20%7C%20Codex%20%7C%20Cursor%20%7C%20Gemini%20CLI%20%7C%20Antigravity-0f172a)](#cài-đặt)

[English](./README.md) | **Tiếng Việt**

> Biến AI Agent thành **đối tác Thiết kế Trải nghiệm Khách hàng (CX) & Service Blueprint** toàn diện. Đi từ **Lời hứa Trải nghiệm**, **Định luật Peak-End & Nỗ lực (CES)** và **Tâm lý Chờ đợi** xuống **Service Blueprint liền mạch**, **Kịch bản Khôi phục (Recovery)**, **Bảng điểm CX cân bằng** và xuất ra **CX Handbook HTML Light-Theme độc lập**.

---

## Demo Đầu Ra Trực Quan

| Ngành nghề | Phạm vi | File JSON nguồn | HTML Độc lập |
| :--- | :--- | :--- | :--- |
| **Quán Cafe Đô Thị (VN/EN)** | To-Be Best-CX Counter-Service (Tại chỗ & Mang đi) | [`examples/cafe-vn-en.json`](./examples/cafe-vn-en.json) | [`examples/service-blueprint-cafe-vn-en.html`](./examples/service-blueprint-cafe-vn-en.html) |
| **B2B PLG SaaS Onboarding (EN)** | Self-serve trial -> paid, chờ `0.1s/1s/10s`, rẽ nhánh Enterprise SSO | [`examples/saas-onboarding-en.json`](./examples/saas-onboarding-en.json) | [`examples/service-blueprint-saas-onboarding-en.html`](./examples/service-blueprint-saas-onboarding-en.html) |

![Demo Service Blueprint — Quán Cafe Đô Thị Việt Nam](./docs/demo-service-blueprint-en.png)

---

## Bộ 4 Skill Thiết Kế CX

| Skill | Vai trò | Đầu ra chính |
| :--- | :--- | :--- |
| **[`cx-studio`](./skills/cx-studio/SKILL.md)** | Điều phối tổng | Điều phối 4 chặng & cổng kiểm duyệt CX khép kín |
| **[`cx-discover-envision`](./skills/cx-discover-envision/SKILL.md)** | Khám phá Outside-In | 3 tầng CX, Lời hứa Trải nghiệm, tách `Hygiene` vs. 1–2 `Signature Peak` + Kết thúc đẹp |
| **[`service-blueprint-brainstorm`](./skills/service-blueprint-brainstorm/SKILL.md)** | Blueprint & HTML Engine | Evidence / Frontstage / Backstage / Support / Thiết kế chờ / Inventory + `render_blueprint.py` |
| **[`cx-recover-measure`](./skills/cx-recover-measure/SKILL.md)** | Khôi phục & Đo lường | Kịch bản Recovery tuyến đầu <=60s, 4 KPI cốt lõi + CES/NPS, vòng lặp kiểm chứng điểm rơi |

### File CX Handbook HTML gồm các góc nhìn tương tác
1. **Banner Lời hứa Trải nghiệm & Chân dung Khách hàng:** Hiển thị lời hứa cốt lõi và đầu ra cho cả nhóm khách ngoại lệ.
2. **Blueprint Matrix:** Ma trận ngang đầy đủ, thêm hàng **Vai trò CX & Đường cảm xúc (`1–5`)**, chuyển **Giờ thường / Cao điểm**, lọc **Actor**, và **Stage Inspector** (`Thiết kế chờ đợi` + `Kịch bản Recovery`).
3. **Inventory Explorer:** Danh mục vật tư/thiết bị tìm kiếm và lọc theo Phân loại & Actor.
4. **Thời gian & Điểm nghẽn:** Biểu đồ so sánh thời lượng và giải pháp khép kín tích hợp thẳng vào quy trình To-Be.
5. **CX Scorecard & Kiểm chứng:** Bảng KPI cốt lõi, kế hoạch nghiên cứu điểm rơi, danh mục Recovery tuyến đầu và xuất **Print / PDF, CSV, MD, JSON**.

*(Tuân thủ Design System v1.2.0 dùng chung: nền giấy ấm `#faf7f2`, điểm nhấn Navy `#000080`, bộ màu trạng thái đồng bộ, và font `Inter` tiếng Việt + Latin nhúng offline trực tiếp trong HTML — không gọi CDN bên ngoài.)*

---

## Cài đặt

### 1. Claude Code
```bash
/plugin marketplace add QuangHo0911/service-blueprint-brainstorm
/plugin install service-blueprint-brainstorm@quangho-skills
```

### 2. OpenAI Codex
```bash
$skill-installer https://github.com/QuangHo0911/service-blueprint-brainstorm/tree/main/skills/service-blueprint-brainstorm
```

### 3. Cursor
1. Mở **Cursor Settings → Customize → Plugins / Skills → Add from GitHub Repository**
2. Dán URL: `https://github.com/QuangHo0911/service-blueprint-brainstorm`

### 4. Gemini CLI
```bash
gemini extensions install https://github.com/QuangHo0911/service-blueprint-brainstorm
```

### 5. Antigravity
```bash
agy plugin install https://github.com/QuangHo0911/service-blueprint-brainstorm
```

### 6. Cài nhanh đa nền tảng (`skills.sh`)
```bash
npx skills add QuangHo0911/service-blueprint-brainstorm
```

---

## Cách Prompt để ra đúng Output

### Chế độ 1 — Co-Brainstorm từng bước cùng AI
Dùng khi bạn mới có ý tưởng, muốn AI dẫn dắt chốt lần lượt 4 chặng trước khi xuất HTML:
```text
Dùng skill service-blueprint-brainstorm để cùng mình brainstorm từng bước và thiết kế Service Blueprint cho [tên sản phẩm / dịch vụ].
Sau khi chốt xong 10 bước, xuất ra file HTML standalone (Light Theme).
```

### Chế độ 2 — Xuất thẳng file HTML (One-Shot)
Dùng khi bạn đã chốt sẵn mô hình kinh doanh & địa điểm:
```text
Dùng skill service-blueprint-brainstorm thiết kế và xuất luôn file HTML Service Blueprint với bối cảnh:
- Sản phẩm / Dịch vụ: [VD: Phòng khám nha khoa]
- Business model: [VD: Đặt lịch trước kết hợp khách vãng lai]
- Địa điểm: [VD: Quận 1, TP. Hồ Chí Minh]
- Nhánh chính: [VD: Khám tổng quát vs. Tái khám niềng răng]
```

---

## Giấy phép

Phát hành theo [Giấy phép MIT](./LICENSE) — thoải mái sử dụng, tùy chỉnh và chia sẻ cho cả dự án cá nhân lẫn thương mại.
