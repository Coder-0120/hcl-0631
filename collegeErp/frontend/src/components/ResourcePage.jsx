import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { Eye, Pencil, Plus, RotateCcw, Search, Trash2, History } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, listItems } from '../api/services.js';
import { getErrorMessage } from '../api/http.js';
import { ConfirmDialog, EmptyState, ErrorState, LoadingState, Modal, PageTitle, StatusBadge } from './common.jsx';
import { getFieldValue } from '../pages/resources.js';

const pagedResource = new Set(['departments', 'courses', 'semesters', 'subjects', 'faculty']);

function visibleFields(config, mode) {
  if (mode === 'promote') return [
    { name: 'nextSemesterId', label: 'Next semester', type: 'select', source: 'semesters', valueKey: 'semesterId', labelKey: 'semesterName', higherThanCurrent: true, required: true },
    { name: 'academicYear', label: 'Academic year (YYYY-YYYY)', placeholder: '2027-2028', pattern: '\\d{4}-\\d{4}', required: true },
    { name: 'enrollmentDate', label: 'Enrollment date', type: 'date', required: true },
  ];
  if (mode !== 'edit' || !config.editFields) return config.fields;
  return config.editFields.map((name) => {
    const field = config.fields.find((item) => item.name === name);
    if (field) return field;
    if (name === 'status') {
      const options = config.apiKey === 'students' ? ['ACTIVE', 'INACTIVE', 'GRADUATED', 'SUSPENDED']
        : config.apiKey === 'faculty' ? ['ACTIVE', 'ON_LEAVE', 'INACTIVE', 'RESIGNED']
          : ['ACTIVE', 'COMPLETED', 'CANCELLED'];
      return { name, label: 'Status', type: 'select', options, required: true };
    }
    if (name === 'isActive') return { name, label: 'Active', type: 'checkbox' };
    return { name, label: name, required: true };
  });
}

function labelFor(record) {
  return record?.fullName || [record?.firstName, record?.lastName].filter(Boolean).join(' ') || record?.name || '';
}

function getPathValue(record, path) {
  return path.split('.').reduce((value, key) => value?.[key], record);
}

export default function ResourcePage({ config, canManage = true }) {
  const service = api[config.apiKey];
  const [records, setRecords] = useState([]);
  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(0);
  const [modal, setModal] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [working, setWorking] = useState(false);
  const [formValues, setFormValues] = useState({});
  const [restoreId, setRestoreId] = useState('');
  const [historyRecords, setHistoryRecords] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [confirming, setConfirming] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      let data;
      if (config.apiKey === 'notices' && canManage) data = await service.admin();
      else if (config.apiKey === 'students' && filters.status) data = await service.byStatus(filters.status);
      else if (config.apiKey === 'students' && filters.courseId) data = await service.byCourse(filters.courseId);
      else if (config.apiKey === 'enrollments' && filters.status) data = await service.byStatus(filters.status);
      else if (config.apiKey === 'assignments' && filters.facultyId) data = await service.byFaculty(filters.facultyId);
      else if (config.apiKey === 'assignments' && filters.subjectId) data = await service.bySubject(filters.subjectId);
      else if (config.apiKey === 'assignments' && filters.academicYear) data = await service.byYear(filters.academicYear);
      else {
        const params = {};
        if (pagedResource.has(config.apiKey)) {
          params.page = page;
          params.size = 10;
          if (search.trim()) params.keyword = search.trim();
          config.filters?.forEach(({ name }) => {
            if (filters[name] !== undefined && filters[name] !== '') params[name] = filters[name];
          });
        }
        data = await service.list(Object.keys(params).length ? params : undefined);
      }
      setPageData(!Array.isArray(data) ? data : null);
      const items = listItems(data);
      const withNames = items.map((item) => ({ ...item, fullName: labelFor(item) }));
      setRecords(config.apiKey === 'students' && filters.status && filters.courseId
        ? withNames.filter((item) => String(item.courseId) === String(filters.courseId))
        : withNames);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [canManage, config.apiKey, filters, page, search, service]);

  useEffect(() => { load(); }, [load]);

  // Resource pages can be reused by the router; clear filters/search when the tab changes.
  useEffect(() => { setSearch(''); setFilters({}); setPage(0); }, [config.apiKey]);

  const filtered = useMemo(() => {
    if (pagedResource.has(config.apiKey)) return records;
    let rows = records;
    config.filters?.forEach(({ name }) => {
      if (filters[name]) rows = rows.filter((row) => String(row[name]) === String(filters[name]));
    });
    if (search.trim()) {
      const term = search.trim().toLowerCase();
      rows = rows.filter((row) => Object.values(row).some((value) => String(value ?? '').toLowerCase().includes(term)));
    }
    return rows;
  }, [config.apiKey, config.filters, filters, records, search]);

  async function submitForm(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const fields = visibleFields(config, modal.mode);
    const body = {};
    for (const field of fields) {
      if (field.type === 'checkbox') body[field.name] = formData.get(field.name) === 'on';
      else {
        const raw = formData.get(field.name);
        body[field.name] = field.type === 'number' && raw !== '' ? Number(raw) : (raw === '' ? null : raw);
      }
    }
    setWorking(true);
    try {
      let result;
      if (modal.mode === 'promote') result = await service.promote(selectedRecord[config.idField], body);
      else if (modal.mode === 'edit') result = await service.update(selectedRecord[config.idField], body);
      else result = await service.create(body);
      setModal(null);
      setSelectedRecord(null);
      if (result?.[config.createdSecret]) {
        setSelectedRecord(result);
        setModal({ mode: 'created' });
      } else {
        toast.success(modal.mode === 'edit' ? 'Changes saved.' : modal.mode === 'promote' ? 'Student promoted.' : 'Record created.');
        await load();
      }
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
    } finally {
      setWorking(false);
    }
  }

  async function removeRecord(record) {
    try {
      await service.remove(record[config.idField]);
      toast.success('Record deleted.');
      await load();
    } catch (requestError) { toast.error(getErrorMessage(requestError)); }
  }

  async function restoreById(event) {
    event.preventDefault();
    const id = Number(restoreId);
    if (!Number.isInteger(id) || id < 1) {
      toast.error('Enter a valid record ID.');
      return;
    }
    try {
      await service.restore(id);
      setRestoreId('');
      setModal(null);
      toast.success('Record restored.');
      await load();
    } catch (requestError) { toast.error(getErrorMessage(requestError)); }
  }

  async function completeEnrollment(record) {
    try {
      await service.complete(record[config.idField]);
      toast.success('Enrollment completed.');
      await load();
    } catch (requestError) { toast.error(getErrorMessage(requestError)); }
  }

  async function runConfirmation() {
    if (!confirmation) return;
    setConfirming(true);
    try { await confirmation.action(); }
    finally { setConfirming(false); setConfirmation(null); }
  }

  async function copyTemporaryPassword() {
    try {
      await navigator.clipboard.writeText(selectedRecord?.[config.createdSecret] || '');
      toast.success('Temporary password copied.');
    } catch {
      toast.error('Clipboard access is unavailable. Select and copy the password manually.');
    }
  }

  async function openDetails(record) {
    setSelectedRecord(record);
    setModal({ mode: 'details' });
    if (config.apiKey === 'notices') return;
    try {
      const detail = await service.one(record[config.idField]);
      setSelectedRecord(detail);
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
    }
  }

  async function openEnrollmentHistory(record) {
    setSelectedRecord(record);
    setModal({ mode: 'history' });
    setHistoryLoading(true);
    try { setHistoryRecords(listItems(await service.byStudent(record.studentId))); }
    catch (requestError) { toast.error(getErrorMessage(requestError)); }
    finally { setHistoryLoading(false); }
  }

  const maxPages = pageData?.totalPages ?? 1;
  const displayFields = modal?.mode === 'created' ? [] : visibleFields(config, modal?.mode || 'create');

  return (
    <div className="page-content">
      <PageTitle eyebrow="Institutional records" title={config.title} description={config.description}
        actions={canManage && <div className="heading-button-group">
          {config.apiKey !== 'notices' && <button className="button button-outline" onClick={() => setModal({ mode: 'restore-id' })}><RotateCcw size={15} /> Restore by ID</button>}
          {!config.hideCreate && <button className="button button-primary" onClick={() => { setSelectedRecord(null); setFormValues({}); setModal({ mode: 'create' }); }}><Plus size={17} /> {config.createLabel || `Add ${config.title.toLowerCase().replace(/s$/, '')}`}</button>}
        </div>} />

      <section className="panel data-panel">
        <div className="table-toolbar">
          <label className="search-field"><Search size={16} /><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} placeholder={`Search ${config.title.toLowerCase()}…`} aria-label={`Search ${config.title}`} /></label>
          {config.filters?.map((item) => <FilterInput key={item.name} filter={item} filterValues={filters} value={filters[item.name] || ''} onChange={(value) => { setFilters((current) => ({ ...current, [item.name]: value, ...(item.name === 'departmentId' ? { courseId: '', semesterId: '', facultyId: '', subjectId: '' } : {}), ...(item.name === 'courseId' ? { semesterId: '', subjectId: '' } : {}), ...(item.name === 'semesterId' ? { subjectId: '' } : {}) })); setPage(0); }} />)}
          <span className="record-count">{pageData?.totalElements ?? filtered.length} records</span>
        </div>
        {loading ? <LoadingState label={`Loading ${config.title.toLowerCase()}…`} />
          : error ? <ErrorState error={error} retry={load} />
            : filtered.length === 0 ? <EmptyState title={`No ${config.title.toLowerCase()} found`} text={search || Object.values(filters).some(Boolean) ? 'Adjust your search or filters and try again.' : 'Create the first record to get started.'} />
              : <div className="table-responsive"><table className="table app-table align-middle mb-0">
                <thead><tr>{config.columns.map(([, title]) => <th key={title}>{title}</th>)}<th className="actions-heading">Actions</th></tr></thead>
                <tbody>{filtered.map((record, index) => {
                  const recordKey = record[config.idField] ?? record.id ?? `${config.apiKey}-${index}`;
                  return <tr key={recordKey}>
                    {config.columns.map(([key, title]) => {
                      const value = getFieldValue(record, key);
                      return <td key={title}>{key === 'status' || key === 'isActive' || key === 'published' || key === 'noticeState'
                        ? <StatusBadge value={key === 'isActive' ? (value ? 'ACTIVE' : 'INACTIVE') : value}
                        />
                        : key.toLowerCase().includes('date') && value ? String(value).slice(0, 10)
                          : value === null || value === undefined || value === '' ? '—' : String(value)}</td>;
                    })}
                    <td><div className="row-actions">
                      <button className="icon-button small-icon" onClick={() => openDetails(record)} aria-label="View details" title="View details"><Eye size={16} /></button>
                      {!config.hideEdit && <button className="icon-button small-icon" onClick={() => { setSelectedRecord(record); setModal({ mode: 'edit' }); }} aria-label="Edit" title="Edit"><Pencil size={15} /></button>}
                      {config.apiKey === 'enrollments' && record.status === 'ACTIVE' && canManage && <Fragment key={`enrollment-actions-${recordKey}`}>
                        <button className="button button-outline mini-action" onClick={() => { setSelectedRecord(record); setModal({ mode: 'promote' }); }}>Promote</button>
                        <button className="icon-button small-icon" onClick={() => setConfirmation({ title: 'Complete enrollment', description: `Mark ${labelFor(record) || 'this enrollment'} as complete? This operation cannot be undone.`, confirmLabel: 'Complete enrollment', action: () => completeEnrollment(record) })} aria-label="Complete enrollment" title="Complete enrollment"><RotateCcw size={15} /></button>
                      </Fragment>}
                      {config.apiKey === 'enrollments' && canManage && <Fragment key={`enrollment-record-actions-${recordKey}`}><button className="icon-button small-icon" onClick={() => openEnrollmentHistory(record)} aria-label="Student enrollment history" title="Student enrollment history"><History size={15} /></button><button className="icon-button small-icon danger-icon" onClick={() => setConfirmation({ title: 'Delete enrollment', description: `Delete the enrollment for ${record.studentName || 'this student'}? The record can be restored by ID.`, confirmLabel: 'Delete enrollment', action: () => removeRecord(record) })} aria-label="Delete enrollment" title="Delete enrollment"><Trash2 size={15} /></button></Fragment>}
                      {config.apiKey !== 'notices' && config.apiKey !== 'enrollments' && canManage && <button className="icon-button small-icon danger-icon" onClick={() => setConfirmation({ title: 'Delete record', description: `Delete ${labelFor(record) || 'this record'}? The record can be restored by ID if supported.`, confirmLabel: 'Delete record', action: () => removeRecord(record) })} aria-label="Delete" title="Delete"><Trash2 size={15} /></button>}
                      {config.apiKey === 'notices' && canManage && <button className="icon-button small-icon danger-icon" onClick={() => setConfirmation({ title: 'Delete notice', description: `Delete “${record.title}”? This operation cannot be undone.`, confirmLabel: 'Delete notice', action: () => removeRecord(record) })} aria-label="Delete notice" title="Delete notice"><Trash2 size={15} /></button>}
                    </div></td>
                  </tr>;
                })}</tbody>
              </table></div>}
        {!loading && !error && pagedResource.has(config.apiKey) && maxPages > 1 && <div className="pagination-row"><span>Page {page + 1} of {maxPages}</span><div><button className="button button-outline" disabled={page === 0} onClick={() => setPage((value) => value - 1)}>Previous</button><button className="button button-outline" disabled={page + 1 >= maxPages} onClick={() => setPage((value) => value + 1)}>Next</button></div></div>}
      </section>

      {modal && modal.mode === 'details' && selectedRecord && <Modal title={`${config.title.replace(/ies$/, 'y').replace(/s$/, '')} details`} onClose={() => setModal(null)}>
        <dl className="detail-list">{Object.entries(selectedRecord).filter(([, value]) => value !== null && value !== undefined).map(([key, value]) => <div key={key}><dt>{key.replace(/([A-Z])/g, ' $1')}</dt><dd>{typeof value === 'object' ? JSON.stringify(value) : String(value)}</dd></div>)}</dl>
      </Modal>}

      {modal?.mode === 'history' && <Modal title={`Enrollment history · ${selectedRecord?.studentName || 'Student'}`} onClose={() => setModal(null)} wide>
        {historyLoading ? <LoadingState label="Loading student history…" /> : historyRecords.length === 0 ? <EmptyState title="No enrollment history" text="The backend returned no other enrollment records for this student." /> : <div className="table-responsive"><table className="table app-table align-middle"><thead><tr><th>Academic year</th><th>Semester</th><th>Course</th><th>Enrollment date</th><th>Status</th></tr></thead><tbody>{historyRecords.map((item) => <tr key={item.enrollmentId}><td>{item.academicYear}</td><td>{item.semesterName} · {item.semesterNumber}</td><td>{item.courseName}</td><td>{item.enrollmentDate}</td><td><StatusBadge value={item.status} /></td></tr>)}</tbody></table></div>}
      </Modal>}

      {modal?.mode === 'restore-id' && <Modal title={`Restore ${config.title.toLowerCase().replace(/s$/, '')}`} onClose={() => setModal(null)}>
        <form className="form-grid" onSubmit={restoreById}><p className="field-span form-hint">Deleted records are omitted from this API’s standard list. Enter the record ID to request restoration.</p><label className="form-field field-span"><span>Record ID</span><input className="form-control" type="number" min="1" value={restoreId} onChange={(event) => setRestoreId(event.target.value)} required /></label><div className="form-actions"><button className="button button-outline" type="button" onClick={() => setModal(null)}>Cancel</button><button className="button button-primary">Restore record</button></div></form>
      </Modal>}

      {modal && (modal.mode === 'create' || modal.mode === 'edit' || modal.mode === 'promote') && <Modal title={modal.mode === 'promote' ? `Promote ${labelFor(selectedRecord)}` : modal.mode === 'edit' ? `Edit ${config.title.toLowerCase().replace(/s$/, '')}` : config.createLabel || `Add ${config.title.toLowerCase().replace(/s$/, '')}`} onClose={() => setModal(null)} wide>
        <form className="form-grid" onSubmit={submitForm}>
          {displayFields.map((field) => <FormInput key={field.name} field={field} current={selectedRecord?.[field.name]} context={{ ...(selectedRecord || {}), ...formValues }} onValueChange={(name, value) => setFormValues((old) => ({ ...old, [name]: value, ...(name === 'courseId' ? { semesterId: '' } : {}), ...(name === 'departmentId' ? { facultyId: '', subjectId: '' } : {}) }))} />)}
          <div className="form-actions"><button className="button button-outline" type="button" onClick={() => setModal(null)}>Cancel</button><button className="button button-primary" type="submit" disabled={working}>{working ? 'Saving…' : modal.mode === 'edit' ? 'Save changes' : modal.mode === 'promote' ? 'Promote student' : 'Create record'}</button></div>
        </form>
      </Modal>}

      {modal?.mode === 'created' && <Modal title="Account created" onClose={() => { setModal(null); setSelectedRecord(null); load(); }}>
        <div className="secret-confirmation"><div className="secret-notice"><strong>Save these credentials securely</strong><p>{getPathValue(selectedRecord, 'message') || 'The temporary password is shown only here. It cannot be recovered from this screen after it closes.'}</p></div>
          {config.createdIdentifier && <div className="generated-identifier"><span>{config.createdIdentifier.label}</span><code>{getPathValue(selectedRecord, config.createdIdentifier.path) || '—'}</code></div>}
          <div className="secret-credential"><span>Temporary password</span><code>{selectedRecord?.[config.createdSecret]}</code></div>
          <div className="form-actions"><button className="button button-outline" onClick={copyTemporaryPassword}>Copy password</button><button className="button button-primary" onClick={() => { setModal(null); setSelectedRecord(null); load(); }}>Done</button></div></div>
      </Modal>}
      {confirmation && <ConfirmDialog title={confirmation.title} description={confirmation.description} confirmLabel={confirmation.confirmLabel} busy={confirming} onCancel={() => setConfirmation(null)} onConfirm={runConfirmation} />}
    </div>
  );
}

function FormInput({ field, current, context, onValueChange }) {
  const [options, setOptions] = useState([]);
  const [loadError, setLoadError] = useState('');
  useEffect(() => {
    if (!field.source) return;
    let active = true;
    const params = field.source === 'students' ? undefined
      : field.source === 'faculty' ? { page: 0, size: 100, status: 'ACTIVE' }
        : { page: 0, size: 100, active: true };
    api[field.source].list(params).then((data) => {
      if (!active) return;
      let items = listItems(data);
      if (field.source === 'students') items = items.filter((item) => item.status === 'ACTIVE');
      if (field.dependsOn && context?.[field.dependsOn]) {
        items = items.filter((item) => String(item[field.filterKey]) === String(context[field.dependsOn]));
      } else if (field.dependsOn) {
        items = [];
      }
      if (field.higherThanCurrent && context) {
        items = items.filter((item) => item.courseId === context.courseId && item.semesterNumber > context.semesterNumber);
      }
      setOptions(items);
    }).catch((error) => { if (active) setLoadError(getErrorMessage(error)); });
    return () => { active = false; };
  }, [context?.[field.dependsOn], context?.courseId, context?.semesterNumber, field.dependsOn, field.filterKey, field.higherThanCurrent, field.source]);

  const value = current ?? field.defaultValue ?? '';
  const common = { id: field.name, name: field.name, required: field.required, defaultValue: value, min: field.min, max: field.max, maxLength: field.maxLength, pattern: field.pattern, placeholder: field.placeholder, className: 'form-control' };
  return <label className={`form-field ${field.type === 'textarea' ? 'field-span' : ''}`} htmlFor={field.name}>
    <span>{field.label}{field.required && <i aria-hidden="true"> *</i>}</span>
    {field.type === 'select'
      ? <select {...common} value={context?.[field.name] ?? value} onChange={(event) => onValueChange?.(field.name, event.target.value)} className="form-select"><option value="">Select…</option>{(field.options || options).map((option, index) => {
        const optionValue = typeof option === 'string' ? option : option[field.valueKey];
        const text = typeof option === 'string' ? option.replaceAll('_', ' ') : (labelFor(option) || option[field.labelKey]);
        const optionLabel = field.valueKey === 'semesterId' ? getFieldValue(option, 'semesterLabel') : text;
        return <option key={optionValue ?? `${field.name}-${index}`} value={optionValue}>{optionLabel}</option>;
      })}</select>
      : field.type === 'textarea'
        ? <textarea {...common} rows={3} />
        : field.type === 'checkbox'
          ? <span className="checkbox-field"><input id={field.name} name={field.name} type="checkbox" defaultChecked={Boolean(value)} /> {field.label}</span>
          : <input {...common} type={field.type || 'text'} />}
    {loadError && <small className="field-error">{loadError}</small>}
  </label>;
}

function FilterInput({ filter, value, onChange, filterValues = {} }) {
  const [options, setOptions] = useState([]);
  useEffect(() => {
    if (!filter.source) return;
    let active = true;
    api[filter.source].list(filter.source === 'students' ? undefined : { page: 0, size: 100 })
      .then((data) => { if (active) { let rows = listItems(data); if (filter.dependsOn) rows = filterValues[filter.dependsOn] ? rows.filter((row) => String(row[filter.filterKey]) === String(filterValues[filter.dependsOn])) : []; setOptions(rows); } })
      .catch((error) => { if (active) toast.error(getErrorMessage(error)); });
    return () => { active = false; };
  }, [filter.source, filter.dependsOn, filter.filterKey, filterValues[filter.dependsOn]]);

  const items = filter.options || options.map((option) => ({
    value: option[filter.valueKey],
    label: labelFor(option) || option[filter.labelKey],
  }));
  if (filter.type === 'text') return <input className="form-control filter-select" type="text" value={value} onChange={(event) => onChange(event.target.value)} placeholder={filter.placeholder || filter.label} aria-label={filter.label} />;
  return <select className="form-select filter-select" value={value} onChange={(event) => onChange(event.target.value)} aria-label={filter.label}>
    <option value="">{filter.label}</option>
    {items.map((item, index) => {
      const optionValue = typeof item === 'string' ? item : item.value;
      const label = typeof item === 'string' ? item.replaceAll('_', ' ') : item.label;
      return <option key={optionValue ?? `${filter.name}-${index}`} value={optionValue}>{label}</option>;
    })}
  </select>;
}
