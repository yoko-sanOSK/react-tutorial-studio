/** 画面に渡すログインユーザーの情報（サーバーコンポーネントから props で渡す）。 */
export type SessionUser = {
  /** Google アカウントの一意な ID。進捗の保存キーに使う */
  id: string;
  name: string;
  image: string | null;
};
