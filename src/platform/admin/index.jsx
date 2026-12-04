import React, { useCallback, useState } from 'react';
import { Eye } from 'lucide-react';
import { AccessDenied, AdminError, AdminToast, Loading, useAdminData } from './components.jsx';
import { pathEndpoint, pathHref } from './data.js';
import { PathList } from './PathList.jsx';
import { PathEditor } from './PathEditor.jsx';
import { Suggestions } from './Suggestions.jsx';
import './admin.css';

function Preview({ request, catalog, route, renderPathPreview }) {
  const { data, error, reload } = useAdminData(request, pathEndpoint(route.id));
  if (error) return <AdminError error={error} retry={reload} />;
  if (!data) return <Loading />;
  const path = { ...data, courseIds: data.courseIds.filter(id => catalog.coursesById.has(id)) };
  return (
    <>
      <div className="preview-banner">
        <span><Eye size={16} aria-hidden="true" />Preview · {path.name}</span>
        <a className="button" href={pathHref(path.id)}>Back to editor</a>
      </div>
      {renderPathPreview(path)}
    </>
  );
}

function Workspace({ platform: { api, accountId }, catalog, route, renderPathPreview }) {
  const request = useCallback((url, options) => api.request(url, { ...options, accountId }), [api, accountId]);
  const [notice, setNotice] = useState(null);
  const clearNotice = useCallback(() => setNotice(null), []);
  const props = { request, catalog, route, notify: setNotice };

  return (
    <div className="admin-workspace">
      {route.page === 'admin-paths' && <PathList {...props} />}
      {route.page === 'admin-edit' && <PathEditor key={route.id ?? 'new'} {...props} />}
      {route.page === 'admin-preview' && <Preview key={route.id} {...props} renderPathPreview={renderPathPreview} />}
      {route.page === 'admin-suggestions' && <Suggestions key={route.id ?? ''} {...props} />}
      <AdminToast notice={notice} onClose={clearNotice} />
    </div>
  );
}

export function AdminPage({ platform, catalog, route, renderPathPreview }) {
  if (platform.fault && !platform.profile) return <AdminError error={platform.fault} retry={platform.retry} />;
  if (platform.configuration === undefined || (platform.sessionReady === false && !platform.profile)) return <Loading />;
  if (!platform.accountId || !platform.profile?.roles.includes('admin')) return <AccessDenied />;
  return <Workspace key={platform.accountId} platform={platform} catalog={catalog} route={route} renderPathPreview={renderPathPreview} />;
}
