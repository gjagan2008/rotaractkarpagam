/* ==========================================================================
   PRIVATE ADMIN DASHBOARD CONTROLLER
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const { request, setStoredToken, escapeHtml, formatDate } = window.RKCE_API;
  const { renderLoading, showToast } = window.RKCE_UI;

  const contentArea = document.getElementById('adminContentArea');
  const sectionTitle = document.getElementById('adminSectionTitle');
  const userBadge = document.getElementById('adminUserBadge');
  const topActions = document.getElementById('adminTopActions');
  const navButtons = document.querySelectorAll('.admin-nav-btn');
  const adminUsersNavItem = document.getElementById('adminUsersNavItem');
  const logoutBtn = document.getElementById('adminLogoutBtn');

  const modal = document.getElementById('adminModal');
  const modalTitle = document.getElementById('adminModalTitle');
  const modalBody = document.getElementById('adminModalBody');
  const modalClose = document.getElementById('adminModalClose');

  let currentAdmin = null;
  let activeSection = 'overview';

  const canDeleteContent = () =>
    currentAdmin && ['super_admin', 'admin'].includes(currentAdmin.role);

  const canManageAdmins = () =>
    currentAdmin && ['super_admin', 'admin'].includes(currentAdmin.role);

  const closeModal = () => modal.classList.remove('is-open');
  modalClose?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // Verify authentication
  try {
    const me = await request('/auth/me');
    currentAdmin = me.data.admin;
  } catch {
    setStoredToken('');
    window.location.href = 'login.html';
    return;
  }

  userBadge.textContent = `Signed in as ${currentAdmin.name} (${currentAdmin.role.replace('_', ' ').toUpperCase()})`;
  if (canManageAdmins() && adminUsersNavItem) {
    adminUsersNavItem.style.display = 'block';
  }

  logoutBtn?.addEventListener('click', async () => {
    try {
      await request('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore logout network error and clear local state
    }
    setStoredToken('');
    window.location.href = 'login.html';
  });

  /* --------------------------------------------------------------------------
     DECLARATIVE CONTENT MODULE DEFINITIONS (DRY CRUD)
     -------------------------------------------------------------------------- */
  const MODULES = {
    events: {
      title: 'Manage Events',
      listEndpoint: '/events/admin/all',
      saveEndpoint: '/events',
      multipart: true,
      columns: ['Title', 'Date & Venue', 'Category & Status', 'Flags'],
      rowHtml: (item) => `
        <td><strong>${escapeHtml(item.title)}</strong><br><small style="color:var(--text-muted);">${escapeHtml(item.shortSummary)}</small></td>
        <td>${escapeHtml(item.displayDate || formatDate(item.eventDate))}<br><small>${escapeHtml(item.venue)}</small></td>
        <td><span class="badge badge-burgundy">${escapeHtml(item.status)}</span> <span class="badge badge-champagne">${escapeHtml(item.category)}</span></td>
        <td>${item.isPublished ? 'Published' : 'Draft'}${item.isPlaceholder ? ' • Placeholder' : ''}</td>
      `,
      fields: [
        { name: 'title', label: 'Event Title', type: 'text', required: true },
        { name: 'shortSummary', label: 'Short Summary', type: 'text', required: true },
        { name: 'description', label: 'Full Description', type: 'textarea', required: true },
        { name: 'eventDate', label: 'Event Date', type: 'date', required: true },
        { name: 'displayDate', label: 'Display Date Label (e.g. September 25, 2026)', type: 'text' },
        { name: 'time', label: 'Time', type: 'text', default: '4:00 PM' },
        { name: 'venue', label: 'Venue', type: 'text', required: true },
        { name: 'theme', label: 'Theme (Optional)', type: 'text' },
        {
          name: 'category',
          label: 'Category',
          type: 'select',
          options: ['Installation', 'Community Service', 'Club Service', 'Professional Development', 'International Service', 'Fellowship'],
        },
        { name: 'status', label: 'Status', type: 'select', options: ['upcoming', 'completed', 'cancelled'] },
        { name: 'maxParticipants', label: 'Max Participants (0 = unlimited)', type: 'number', default: 0 },
        { name: 'image', label: 'Upload Event Photo (JPEG/PNG/WebP)', type: 'file' },
        { name: 'imageUrl', label: 'Or Image URL', type: 'text' },
        { name: 'registrationOpen', label: 'Registration Open', type: 'checkbox', default: true },
        { name: 'isFeatured', label: 'Feature on Home Page', type: 'checkbox', default: false },
        { name: 'isPlaceholder', label: 'Mark as Editable Placeholder', type: 'checkbox', default: false },
        { name: 'isPublished', label: 'Published', type: 'checkbox', default: true },
      ],
    },

    projects: {
      title: 'Manage Projects',
      listEndpoint: '/projects/admin/all',
      saveEndpoint: '/projects',
      multipart: true,
      columns: ['Title', 'Category & Status', 'Timeline', 'Flags'],
      rowHtml: (item) => `
        <td><strong>${escapeHtml(item.title)}</strong><br><small style="color:var(--text-muted);">${escapeHtml(item.shortDescription)}</small></td>
        <td><span class="badge badge-champagne">${escapeHtml(item.category)}</span> <span class="badge badge-burgundy">${escapeHtml(item.status)}</span></td>
        <td>${escapeHtml(item.timeline || '—')}</td>
        <td>${item.isPublished ? 'Published' : 'Draft'}${item.isPlaceholder ? ' • Placeholder' : ''}</td>
      `,
      fields: [
        { name: 'title', label: 'Project Title', type: 'text', required: true },
        {
          name: 'category',
          label: 'Category',
          type: 'select',
          options: ['Community Service', 'Education & Literacy', 'Environment', 'Health & Wellness', 'Leadership & Youth'],
        },
        { name: 'status', label: 'Status', type: 'select', options: ['planned', 'ongoing', 'completed'] },
        { name: 'timeline', label: 'Timeline', type: 'text', default: '2026–2027 Term' },
        { name: 'shortDescription', label: 'Short Description', type: 'text', required: true },
        { name: 'description', label: 'Full Description', type: 'textarea', required: true },
        { name: 'objectives', label: 'Objectives (one per line)', type: 'textarea', isList: true },
        { name: 'activities', label: 'Activities (one per line)', type: 'textarea', isList: true },
        { name: 'impactSummary', label: 'Impact Summary', type: 'textarea' },
        { name: 'image', label: 'Upload Project Photo', type: 'file' },
        { name: 'imageUrl', label: 'Or Image URL', type: 'text' },
        { name: 'isFeatured', label: 'Feature on Home Page', type: 'checkbox', default: false },
        { name: 'isPlaceholder', label: 'Mark as Editable Placeholder', type: 'checkbox', default: false },
        { name: 'isPublished', label: 'Published', type: 'checkbox', default: true },
      ],
    },

    team: {
      title: 'Manage Team Members',
      listEndpoint: '/team/admin/all',
      saveEndpoint: '/team',
      multipart: true,
      columns: ['Name', 'Role', 'Category', 'Order & Status'],
      rowHtml: (item) => `
        <td><strong>${escapeHtml(item.name)}</strong></td>
        <td>${escapeHtml(item.role)}</td>
        <td><span class="badge badge-champagne">${escapeHtml(item.category)}</span></td>
        <td>Order ${escapeHtml(item.displayOrder)} • ${item.isPublished ? 'Published' : 'Hidden'}</td>
      `,
      fields: [
        { name: 'name', label: 'Full Name (e.g. Rtr. Name)', type: 'text', required: true },
        { name: 'role', label: 'Role / Designation', type: 'text', required: true },
        { name: 'category', label: 'Category', type: 'select', options: ['office_bearer', 'board_member'] },
        { name: 'bio', label: 'Bio / Description', type: 'textarea' },
        { name: 'email', label: 'Email (Optional)', type: 'email' },
        { name: 'linkedinUrl', label: 'LinkedIn URL (Optional)', type: 'text' },
        { name: 'displayOrder', label: 'Display Order', type: 'number', default: 0 },
        { name: 'image', label: 'Upload Profile Photo', type: 'file' },
        { name: 'imageUrl', label: 'Or Photo URL', type: 'text', readFrom: 'photoUrl' },
        { name: 'isPlaceholder', label: 'Mark as Editable Placeholder', type: 'checkbox', default: false },
        { name: 'isPublished', label: 'Published', type: 'checkbox', default: true },
      ],
    },

    gallery: {
      title: 'Manage Gallery Images',
      listEndpoint: '/gallery/admin/all',
      saveEndpoint: '/gallery',
      multipart: true,
      columns: ['Title', 'Category', 'Event Date', 'Flags'],
      rowHtml: (item) => `
        <td><strong>${escapeHtml(item.title)}</strong><br><small style="color:var(--text-muted);">${escapeHtml(item.caption)}</small></td>
        <td><span class="badge badge-rose">${escapeHtml(item.category)}</span></td>
        <td>${escapeHtml(item.eventDate || '—')}</td>
        <td>${item.isPublished ? 'Published' : 'Draft'}${item.isPlaceholder ? ' • Placeholder' : ''}</td>
      `,
      fields: [
        { name: 'title', label: 'Photo Title', type: 'text', required: true },
        {
          name: 'category',
          label: 'Category',
          type: 'select',
          options: ['Installation', 'Community Service', 'Club Meetings', 'Fellowship', 'Leadership'],
        },
        { name: 'eventDate', label: 'Event / Date Label', type: 'text' },
        { name: 'caption', label: 'Caption', type: 'textarea' },
        { name: 'image', label: 'Upload Photograph (Cloudinary)', type: 'file' },
        { name: 'imageUrl', label: 'Or Image URL', type: 'text' },
        { name: 'isFeatured', label: 'Feature on Home Page', type: 'checkbox', default: false },
        { name: 'isPlaceholder', label: 'Mark as Editable Placeholder', type: 'checkbox', default: false },
        { name: 'isPublished', label: 'Published', type: 'checkbox', default: true },
      ],
    },

    achievements: {
      title: 'Manage Achievements',
      listEndpoint: '/achievements/admin/all',
      saveEndpoint: '/achievements',
      multipart: true,
      columns: ['Title', 'Category & Year', 'Issued By', 'Flags'],
      rowHtml: (item) => `
        <td><strong>${escapeHtml(item.title)}</strong></td>
        <td><span class="badge badge-burgundy">${escapeHtml(item.year)}</span> <span class="badge badge-champagne">${escapeHtml(item.category)}</span></td>
        <td>${escapeHtml(item.awardedBy || '—')}</td>
        <td>${item.isPublished ? 'Published' : 'Draft'}${item.isPlaceholder ? ' • Placeholder' : ''}</td>
      `,
      fields: [
        { name: 'title', label: 'Achievement Title', type: 'text', required: true },
        {
          name: 'category',
          label: 'Category',
          type: 'select',
          options: ['Club Milestone', 'District Recognition', 'Rotary Citation', 'Community Impact'],
        },
        { name: 'year', label: 'Year / Term', type: 'text', default: '2026–2027' },
        { name: 'awardedBy', label: 'Awarded / Issued By', type: 'text' },
        { name: 'description', label: 'Description', type: 'textarea', required: true },
        { name: 'image', label: 'Upload Certificate / Photo (Optional)', type: 'file' },
        { name: 'imageUrl', label: 'Or Image URL', type: 'text' },
        { name: 'isFeatured', label: 'Feature on Home Page', type: 'checkbox', default: false },
        { name: 'isPlaceholder', label: 'Mark as Editable Placeholder', type: 'checkbox', default: false },
        { name: 'isPublished', label: 'Published', type: 'checkbox', default: true },
      ],
    },

    announcements: {
      title: 'Manage Announcements',
      listEndpoint: '/announcements/admin/all',
      saveEndpoint: '/announcements',
      multipart: false,
      columns: ['Title', 'Category', 'Published Date', 'Flags'],
      rowHtml: (item) => `
        <td><strong>${escapeHtml(item.title)}</strong><br><small style="color:var(--text-muted);">${escapeHtml(item.summary)}</small></td>
        <td><span class="badge badge-champagne">${escapeHtml(item.category)}</span></td>
        <td>${escapeHtml(formatDate(item.publishedAt))}</td>
        <td>${item.isPinned ? 'Pinned • ' : ''}${item.isPublished ? 'Published' : 'Draft'}</td>
      `,
      fields: [
        { name: 'title', label: 'Announcement Title', type: 'text', required: true },
        {
          name: 'category',
          label: 'Category',
          type: 'select',
          options: ['Official Notice', 'Installation', 'Meeting Update', 'Recruitment', 'General'],
        },
        { name: 'summary', label: 'Summary', type: 'text', required: true },
        { name: 'content', label: 'Full Announcement Content', type: 'textarea', required: true },
        { name: 'publishedAt', label: 'Publish Date', type: 'date' },
        { name: 'isPinned', label: 'Pin to Top', type: 'checkbox', default: false },
        { name: 'isPlaceholder', label: 'Mark as Editable Placeholder', type: 'checkbox', default: false },
        { name: 'isPublished', label: 'Published', type: 'checkbox', default: true },
      ],
    },
  };

  /* --------------------------------------------------------------------------
     MODAL FORM BUILDER FOR CONTENT MODULES
     -------------------------------------------------------------------------- */
  const openEditorModal = (moduleKey, existingItem = null) => {
    const mod = MODULES[moduleKey];
    modalTitle.textContent = existingItem
      ? `Edit ${mod.title.replace('Manage ', '')}`
      : `Add ${mod.title.replace('Manage ', '')}`;

    const fieldsHtml = mod.fields
      .map((field) => {
        const rawVal = existingItem
          ? field.readFrom
            ? existingItem[field.readFrom]
            : existingItem[field.name]
          : field.default;

        if (field.type === 'checkbox') {
          const checked = Boolean(rawVal);
          return `
            <div class="form-group" style="display:flex;align-items:center;gap:10px;">
              <input type="checkbox" id="field_${field.name}" name="${field.name}" ${checked ? 'checked' : ''} />
              <label for="field_${field.name}" style="margin:0;font-weight:600;color:var(--color-burgundy);">${escapeHtml(field.label)}</label>
            </div>`;
        }

        if (field.type === 'select') {
          return `
            <div class="form-group">
              <label class="form-label" for="field_${field.name}">${escapeHtml(field.label)}</label>
              <select class="form-control" id="field_${field.name}" name="${field.name}">
                ${field.options
                  .map(
                    (opt) =>
                      `<option value="${escapeHtml(opt)}" ${rawVal === opt ? 'selected' : ''}>${escapeHtml(opt)}</option>`
                  )
                  .join('')}
              </select>
            </div>`;
        }

        if (field.type === 'textarea') {
          const val =
            field.isList && Array.isArray(rawVal)
              ? rawVal.join('\n')
              : rawVal || '';
          return `
            <div class="form-group">
              <label class="form-label" for="field_${field.name}">${escapeHtml(field.label)}${field.required ? ' *' : ''}</label>
              <textarea class="form-control" id="field_${field.name}" name="${field.name}" ${field.required ? 'required' : ''}>${escapeHtml(val)}</textarea>
            </div>`;
        }

        if (field.type === 'file') {
          return `
            <div class="form-group">
              <label class="form-label" for="field_${field.name}">${escapeHtml(field.label)}</label>
              <input class="form-control" type="file" id="field_${field.name}" name="${field.name}" accept="image/jpeg,image/png,image/webp" />
            </div>`;
        }

        let inputValue = rawVal ?? '';
        if (field.type === 'date' && inputValue) {
          const d = new Date(inputValue);
          if (!Number.isNaN(d.getTime())) {
            inputValue = d.toISOString().split('T')[0];
          }
        }

        return `
          <div class="form-group">
            <label class="form-label" for="field_${field.name}">${escapeHtml(field.label)}${field.required ? ' *' : ''}</label>
            <input class="form-control" type="${field.type}" id="field_${field.name}" name="${field.name}" value="${escapeHtml(inputValue)}" ${field.required ? 'required' : ''} />
          </div>`;
      })
      .join('');

    modalBody.innerHTML = `
      <div id="modalFormStatus"></div>
      <form id="moduleEditorForm">
        ${fieldsHtml}
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px;">
          <button type="button" class="btn btn-secondary btn-sm" id="cancelModalBtn">Cancel</button>
          <button type="submit" class="btn btn-primary btn-sm" id="saveModalBtn">${existingItem ? 'Save Changes' : 'Create Entry'}</button>
        </div>
      </form>
    `;

    document
      .getElementById('cancelModalBtn')
      ?.addEventListener('click', closeModal);

    const form = document.getElementById('moduleEditorForm');
    const statusBox = document.getElementById('modalFormStatus');
    const saveBtn = document.getElementById('saveModalBtn');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      statusBox.innerHTML = '';
      saveBtn.disabled = true;
      saveBtn.textContent = 'Saving...';

      try {
        const endpoint = existingItem
          ? `${mod.saveEndpoint}/${existingItem._id}`
          : mod.saveEndpoint;
        const method = existingItem ? 'PUT' : 'POST';

        if (mod.multipart) {
          const fd = new FormData();
          mod.fields.forEach((field) => {
            const el = form.elements[field.name];
            if (!el) return;
            if (field.type === 'checkbox') {
              fd.append(field.name, el.checked ? 'true' : 'false');
            } else if (field.type === 'file') {
              if (el.files && el.files[0]) {
                fd.append('image', el.files[0]);
              }
            } else {
              fd.append(field.name, el.value);
            }
          });
          await request(endpoint, { method, body: fd });
        } else {
          const payload = {};
          mod.fields.forEach((field) => {
            const el = form.elements[field.name];
            if (!el) return;
            payload[field.name] =
              field.type === 'checkbox' ? el.checked : el.value;
          });
          await request(endpoint, { method, body: JSON.stringify(payload) });
        }

        closeModal();
        showToast(existingItem ? 'Record updated!' : 'Record created!');
        await loadSection(moduleKey);
      } catch (err) {
        statusBox.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = existingItem ? 'Save Changes' : 'Create Entry';
      }
    });

    modal.classList.add('is-open');
  };

  /* --------------------------------------------------------------------------
     SECTION RENDERERS
     -------------------------------------------------------------------------- */
  const renderOverview = async () => {
    sectionTitle.textContent = 'Dashboard Overview';
    topActions.innerHTML = '';
    contentArea.innerHTML = renderLoading('Loading overview...');

    const res = await request('/admin/overview');
    const { counts, recent } = res.data;

    contentArea.innerHTML = `
      <div class="stat-grid">
        <div class="stat-card"><div class="stat-card-label">Total Events</div><div class="stat-card-value">${counts.events}</div></div>
        <div class="stat-card"><div class="stat-card-label">Event Registrations</div><div class="stat-card-value">${counts.registrations}</div></div>
        <div class="stat-card"><div class="stat-card-label">Pending Membership</div><div class="stat-card-value">${counts.pendingMembershipEnquiries}</div></div>
        <div class="stat-card"><div class="stat-card-label">Unread Contacts</div><div class="stat-card-value">${counts.unreadContacts}</div></div>
        <div class="stat-card"><div class="stat-card-label">Projects</div><div class="stat-card-value">${counts.projects}</div></div>
        <div class="stat-card"><div class="stat-card-label">Team Members</div><div class="stat-card-value">${counts.teamMembers}</div></div>
        <div class="stat-card"><div class="stat-card-label">Gallery Items</div><div class="stat-card-value">${counts.galleryItems}</div></div>
        <div class="stat-card"><div class="stat-card-label">Announcements</div><div class="stat-card-value">${counts.announcements}</div></div>
      </div>

      <div class="grid grid-2">
        <div class="admin-panel">
          <h2 style="font-size:1.45rem;margin-bottom:14px;">Recent Event Registrations</h2>
          ${
            recent.registrations.length
              ? `<ul style="list-style:none;padding:0;margin:0;display:grid;gap:10px;">${recent.registrations
                  .map(
                    (r) =>
                      `<li style="padding-bottom:8px;border-bottom:1px solid var(--border-champagne);"><strong>${escapeHtml(r.fullName)}</strong> (${escapeHtml(r.department)})<br><small style="color:var(--text-muted);">${escapeHtml(r.event?.title || 'Event')} • ${escapeHtml(r.status)}</small></li>`
                  )
                  .join('')}</ul>`
              : '<p style="color:var(--text-muted);margin:0;">No registrations submitted yet.</p>'
          }
        </div>
        <div class="admin-panel">
          <h2 style="font-size:1.45rem;margin-bottom:14px;">Recent Membership &amp; Contact Enquiries</h2>
          ${
            recent.members.length || recent.contacts.length
              ? `<ul style="list-style:none;padding:0;margin:0;display:grid;gap:10px;">
                  ${recent.members
                    .map(
                      (m) =>
                        `<li style="padding-bottom:8px;border-bottom:1px solid var(--border-champagne);"><span class="badge badge-champagne">Join</span> <strong>${escapeHtml(m.fullName)}</strong> — ${escapeHtml(m.department)} (${escapeHtml(m.yearOfStudy)})</li>`
                    )
                    .join('')}
                  ${recent.contacts
                    .map(
                      (c) =>
                        `<li style="padding-bottom:8px;border-bottom:1px solid var(--border-champagne);"><span class="badge badge-rose">Contact</span> <strong>${escapeHtml(c.fullName)}</strong> — ${escapeHtml(c.subject)}</li>`
                    )
                    .join('')}
                </ul>`
              : '<p style="color:var(--text-muted);margin:0;">No enquiries received yet.</p>'
          }
        </div>
      </div>
    `;
  };

  const renderContentModule = async (moduleKey) => {
    const mod = MODULES[moduleKey];
    sectionTitle.textContent = mod.title;
    topActions.innerHTML = `<button type="button" class="btn btn-primary btn-sm" id="addModuleBtn">+ Add New</button>`;
    contentArea.innerHTML = renderLoading(`Loading ${mod.title.toLowerCase()}...`);

    document
      .getElementById('addModuleBtn')
      ?.addEventListener('click', () => openEditorModal(moduleKey, null));

    const res = await request(mod.listEndpoint);
    const items = res.data || [];

    if (!items.length) {
      contentArea.innerHTML = `<div class="empty-state"><h3>No entries yet</h3><p>Click "+ Add New" above to publish content.</p></div>`;
      return;
    }

    contentArea.innerHTML = `
      <div class="admin-panel">
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                ${mod.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join('')}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${items
                .map(
                  (item, idx) => `
                  <tr>
                    ${mod.rowHtml(item)}
                    <td style="white-space:nowrap;">
                      <button type="button" class="btn btn-secondary btn-sm" data-edit-idx="${idx}">Edit</button>
                      ${
                        canDeleteContent()
                          ? `<button type="button" class="btn btn-danger btn-sm" data-delete-id="${item._id}">Delete</button>`
                          : ''
                      }
                    </td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    contentArea.querySelectorAll('[data-edit-idx]').forEach((btn) => {
      btn.addEventListener('click', () =>
        openEditorModal(moduleKey, items[Number(btn.dataset.editIdx)])
      );
    });

    contentArea.querySelectorAll('[data-delete-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!window.confirm('Are you sure you want to delete this record?')) {
          return;
        }
        try {
          await request(`${mod.saveEndpoint}/${btn.dataset.deleteId}`, {
            method: 'DELETE',
          });
          showToast('Record deleted.');
          await loadSection(moduleKey);
        } catch (err) {
          showToast(err.message);
        }
      });
    });
  };

  const renderRegistrations = async () => {
    sectionTitle.textContent = 'Event Registrations';
    topActions.innerHTML = '';
    contentArea.innerHTML = renderLoading('Loading event registrations...');

    const res = await request('/events/admin/registrations');
    const items = res.data || [];

    if (!items.length) {
      contentArea.innerHTML = `<div class="empty-state"><h3>No event registrations yet</h3><p>Visitor registrations from Event Details pages will appear here.</p></div>`;
      return;
    }

    contentArea.innerHTML = `
      <div class="admin-panel">
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Participant</th>
                <th>Event</th>
                <th>Academic Info</th>
                <th>Status</th>
                ${canDeleteContent() ? '<th>Actions</th>' : ''}
              </tr>
            </thead>
            <tbody>
              ${items
                .map(
                  (r) => `
                <tr>
                  <td><strong>${escapeHtml(r.fullName)}</strong><br><small>${escapeHtml(r.email)} • ${escapeHtml(r.phone)}</small></td>
                  <td>${escapeHtml(r.event?.title || 'Deleted Event')}</td>
                  <td>${escapeHtml(r.department)} (${escapeHtml(r.yearOfStudy)})</td>
                  <td>
                    ${
                      canDeleteContent()
                        ? `<select class="form-control" style="padding:6px 10px;min-width:130px;" data-reg-status="${r._id}">
                            ${['confirmed', 'pending', 'cancelled']
                              .map(
                                (s) =>
                                  `<option value="${s}" ${r.status === s ? 'selected' : ''}>${s}</option>`
                              )
                              .join('')}
                          </select>`
                        : `<span class="badge badge-champagne">${escapeHtml(r.status)}</span>`
                    }
                  </td>
                  ${
                    canDeleteContent()
                      ? `<td><button type="button" class="btn btn-danger btn-sm" data-reg-del="${r._id}">Delete</button></td>`
                      : ''
                  }
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    contentArea.querySelectorAll('[data-reg-status]').forEach((sel) => {
      sel.addEventListener('change', async () => {
        try {
          await request(
            `/events/admin/registrations/${sel.dataset.regStatus}`,
            {
              method: 'PATCH',
              body: JSON.stringify({ status: sel.value }),
            }
          );
          showToast('Registration status updated.');
        } catch (err) {
          showToast(err.message);
        }
      });
    });

    contentArea.querySelectorAll('[data-reg-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!window.confirm('Delete this event registration?')) return;
        await request(`/events/admin/registrations/${btn.dataset.regDel}`, {
          method: 'DELETE',
        });
        showToast('Registration deleted.');
        await renderRegistrations();
      });
    });
  };

  const renderEnquiries = async (type) => {
    const isMembers = type === 'members';
    sectionTitle.textContent = isMembers
      ? 'Membership Enquiries (Join Rotaract)'
      : 'Contact Messages';
    topActions.innerHTML = '';
    contentArea.innerHTML = renderLoading('Loading enquiries...');

    const endpoint = isMembers ? '/members' : '/contacts';
    const statuses = isMembers
      ? ['pending', 'reviewed', 'accepted', 'archived']
      : ['unread', 'read', 'replied', 'archived'];

    const res = await request(endpoint);
    const items = res.data || [];

    if (!items.length) {
      contentArea.innerHTML = `<div class="empty-state"><h3>No submissions yet</h3><p>Visitor submissions will appear here in real time.</p></div>`;
      return;
    }

    contentArea.innerHTML = `
      <div class="admin-panel">
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Sender</th>
                <th>${isMembers ? 'Department & Year' : 'Subject'}</th>
                <th>Message</th>
                <th>Status</th>
                ${canDeleteContent() ? '<th>Actions</th>' : ''}
              </tr>
            </thead>
            <tbody>
              ${items
                .map(
                  (item) => `
                <tr>
                  <td><strong>${escapeHtml(item.fullName)}</strong><br><small>${escapeHtml(item.email)}${item.phone ? ` • ${escapeHtml(item.phone)}` : ''}</small></td>
                  <td>${isMembers ? `${escapeHtml(item.department)} (${escapeHtml(item.yearOfStudy)})` : escapeHtml(item.subject)}</td>
                  <td style="max-width:300px;">${escapeHtml(item.message || '—')}</td>
                  <td>
                    ${
                      canDeleteContent()
                        ? `<select class="form-control" style="padding:6px 10px;min-width:125px;" data-enq-status="${item._id}">
                            ${statuses
                              .map(
                                (s) =>
                                  `<option value="${s}" ${item.status === s ? 'selected' : ''}>${s}</option>`
                              )
                              .join('')}
                          </select>`
                        : `<span class="badge badge-champagne">${escapeHtml(item.status)}</span>`
                    }
                  </td>
                  ${
                    canDeleteContent()
                      ? `<td><button type="button" class="btn btn-danger btn-sm" data-enq-del="${item._id}">Delete</button></td>`
                      : ''
                  }
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    contentArea.querySelectorAll('[data-enq-status]').forEach((sel) => {
      sel.addEventListener('change', async () => {
        try {
          await request(`${endpoint}/${sel.dataset.enqStatus}`, {
            method: 'PATCH',
            body: JSON.stringify({ status: sel.value }),
          });
          showToast('Status updated.');
        } catch (err) {
          showToast(err.message);
        }
      });
    });

    contentArea.querySelectorAll('[data-enq-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!window.confirm('Delete this submission?')) return;
        await request(`${endpoint}/${btn.dataset.enqDel}`, {
          method: 'DELETE',
        });
        showToast('Submission deleted.');
        await renderEnquiries(type);
      });
    });
  };

  const renderAdminUsers = async () => {
    sectionTitle.textContent = 'Admin Accounts & Roles';
    topActions.innerHTML = `<button type="button" class="btn btn-primary btn-sm" id="addAdminUserBtn">+ Create Admin / Editor</button>`;
    contentArea.innerHTML = renderLoading('Loading admin accounts...');

    document
      .getElementById('addAdminUserBtn')
      ?.addEventListener('click', () => openAdminUserModal());

    const res = await request('/admin/users');
    const users = res.data || [];

    contentArea.innerHTML = `
      <div class="admin-panel">
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${users
                .map(
                  (u, idx) => `
                <tr>
                  <td><strong>${escapeHtml(u.name)}</strong></td>
                  <td>${escapeHtml(u.email)}</td>
                  <td><span class="badge badge-burgundy">${escapeHtml(u.role)}</span></td>
                  <td>${u.isActive ? 'Active' : 'Inactive'}</td>
                  <td style="white-space:nowrap;">
                    <button type="button" class="btn btn-secondary btn-sm" data-admin-edit="${idx}">Edit</button>
                    ${
                      currentAdmin.role === 'super_admin' &&
                      u._id !== currentAdmin._id
                        ? `<button type="button" class="btn btn-danger btn-sm" data-admin-del="${u._id}">Delete</button>`
                        : ''
                    }
                  </td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    contentArea.querySelectorAll('[data-admin-edit]').forEach((btn) => {
      btn.addEventListener('click', () =>
        openAdminUserModal(users[Number(btn.dataset.adminEdit)])
      );
    });

    contentArea.querySelectorAll('[data-admin-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!window.confirm('Delete this administrator account?')) return;
        try {
          await request(`/admin/users/${btn.dataset.adminDel}`, {
            method: 'DELETE',
          });
          showToast('Admin account deleted.');
          await renderAdminUsers();
        } catch (err) {
          showToast(err.message);
        }
      });
    });
  };

  const openAdminUserModal = (user = null) => {
    modalTitle.textContent = user ? 'Edit Admin Account' : 'Create Admin Account';
    const roleOptions =
      currentAdmin.role === 'super_admin'
        ? ['super_admin', 'admin', 'editor']
        : ['admin', 'editor'];

    modalBody.innerHTML = `
      <div id="adminUserModalStatus"></div>
      <form id="adminUserForm">
        <div class="form-group">
          <label class="form-label" for="auName">Full Name *</label>
          <input class="form-control" id="auName" name="name" type="text" required value="${escapeHtml(user?.name || '')}" />
        </div>
        ${
          !user
            ? `<div class="form-group">
                <label class="form-label" for="auEmail">Email *</label>
                <input class="form-control" id="auEmail" name="email" type="email" required />
              </div>`
            : ''
        }
        <div class="form-group">
          <label class="form-label" for="auPassword">${user ? 'New Password (leave blank to keep current)' : 'Password (min 8 chars) *'}</label>
          <input class="form-control" id="auPassword" name="password" type="password" ${user ? '' : 'required'} minlength="8" />
        </div>
        <div class="form-group">
          <label class="form-label" for="auRole">Role</label>
          <select class="form-control" id="auRole" name="role">
            ${roleOptions
              .map(
                (r) =>
                  `<option value="${r}" ${user?.role === r ? 'selected' : ''}>${r}</option>`
              )
              .join('')}
          </select>
        </div>
        ${
          user
            ? `<div class="form-group" style="display:flex;align-items:center;gap:10px;">
                <input type="checkbox" id="auActive" name="isActive" ${user.isActive ? 'checked' : ''} />
                <label for="auActive" style="margin:0;font-weight:600;color:var(--color-burgundy);">Account Active</label>
              </div>`
            : ''
        }
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px;">
          <button type="button" class="btn btn-secondary btn-sm" id="cancelAdminUserBtn">Cancel</button>
          <button type="submit" class="btn btn-primary btn-sm">Save Account</button>
        </div>
      </form>
    `;

    document
      .getElementById('cancelAdminUserBtn')
      ?.addEventListener('click', closeModal);

    const form = document.getElementById('adminUserForm');
    const statusBox = document.getElementById('adminUserModalStatus');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      statusBox.innerHTML = '';

      const payload = {
        name: form.elements.name.value.trim(),
        role: form.elements.role.value,
      };
      if (!user) payload.email = form.elements.email.value.trim();
      if (form.elements.password.value) {
        payload.password = form.elements.password.value;
      }
      if (user && form.elements.isActive) {
        payload.isActive = form.elements.isActive.checked;
      }

      try {
        await request(user ? `/admin/users/${user._id}` : '/admin/users', {
          method: user ? 'PATCH' : 'POST',
          body: JSON.stringify(payload),
        });
        closeModal();
        showToast(user ? 'Admin account updated.' : 'Admin account created.');
        await renderAdminUsers();
      } catch (err) {
        statusBox.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
      }
    });

    modal.classList.add('is-open');
  };

  /* --------------------------------------------------------------------------
     SECTION ROUTER
     -------------------------------------------------------------------------- */
  async function loadSection(section) {
    activeSection = section;
    navButtons.forEach((b) =>
      b.classList.toggle('is-active', b.dataset.section === section)
    );

    try {
      if (section === 'overview') return await renderOverview();
      if (MODULES[section]) return await renderContentModule(section);
      if (section === 'registrations') return await renderRegistrations();
      if (section === 'members') return await renderEnquiries('members');
      if (section === 'contacts') return await renderEnquiries('contacts');
      if (section === 'admins') return await renderAdminUsers();
    } catch (err) {
      contentArea.innerHTML = `<div class="alert alert-error">Failed to load section: ${escapeHtml(err.message)}</div>`;
    }
  }

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => loadSection(btn.dataset.section));
  });

  await loadSection('overview');
});
