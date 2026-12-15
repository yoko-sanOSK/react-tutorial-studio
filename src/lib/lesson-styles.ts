/** 各ステップの styles.css に入れる共通スタイル。 */
export const BASE_CSS = `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #f8fafc;
  color: #0f172a;
}

.card {
  margin: 24px;
  padding: 24px;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12);
}

button {
  font: inherit;
  margin-right: 8px;
  padding: 6px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #ffffff;
  cursor: pointer;
}

button:hover {
  background: #f1f5f9;
}

input {
  font: inherit;
  padding: 6px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
}

.panel {
  margin-top: 12px;
  padding: 12px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #f8fafc;
}

ul {
  padding-left: 20px;
}

li {
  margin: 4px 0;
}
`;
