/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UserApp } from './apps/UserApp';
import { AdminApp } from './apps/AdminApp';

export default function App() {
  const buildMode = import.meta.env.VITE_APP_MODE as string | undefined;

  if (buildMode === 'admin') {
    return <AdminApp />;
  }

  if (buildMode === 'user') {
    return <UserApp />;
  }

  // In unified web dev preview, keep Admin completely absent from the User App UI,
  // while allowing direct access to the separate Admin Studio via /admin or ?mode=admin.
  const isAdminRoute =
    typeof window !== 'undefined' &&
    (window.location.pathname.startsWith('/admin') ||
      new URLSearchParams(window.location.search).get('mode') === 'admin');

  return isAdminRoute ? <AdminApp /> : <UserApp />;
}
