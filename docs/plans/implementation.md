# Implementation plan

1. Establish Next.js static export, TypeScript and test tooling.
2. Write failing tests then implement Japan date helpers, pricing, seat geometry and data validation.
3. Add fixture-tested official HTML adapters and snapshot synchronization with per-venue failure preservation.
4. Add reviewed schedule imports with provenance and precedence.
5. Build responsive dashboard, calendar, profiles, seat explorer and booking planner with a lazy loaded 3D view.
6. Configure daily GitHub Actions synchronization and Pages deployment.
7. Document setup and limitations. Verify tests, typecheck, export and browser flows.

Each behavioral change follows red, green and refactor.

## 公開個人 X 調查
1. 以官方人物頁核對帳號連結。
2. 查閱公開貼文索引並整理月出演公告候選與來源。
3. 檢查結果覆蓋率及未確認項目，公告圖片經人工核對後再匯入。
4. 檢查公開彙整試算表的分頁與日期欄，保留原始儲存格供人工核對。
5. 補齊 X 公告的日本時間與平台欄位，檢查人物頁的 Instagram 連結，保留場次範圍未知狀態。
6. 優先追蹤 azarashipuni2 的月彙整貼文及其試算表，個人公告補充異動。Instagram 精選列為後續登入查核。

## Monthly aggregate integration
1. Test CSV parsing, session scope, date validation and failure preservation.
2. Implement public aggregate discovery and sheet parsing with conservative name matching.
3. Merge aggregate schedules with reviewed announcements and display provenance.
4. Run synchronization, tests, typecheck and static build. Retain daily 06:00 JST workflow.
