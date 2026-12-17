import { useEffect, useState } from 'react';
import { api } from './api.js';

const STATUSES = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');

  const run = async (action) => {
    try {
      setError('');
      await action?.();
      setJobs(await api());
      return true;
    } catch (e) { setError(e.message); return false; }
  };
  useEffect(() => { run(); }, []);

  const add = async (e) => {
    e.preventDefault();
    const form = e.target;
    if (await run(() => api('', 'POST', Object.fromEntries(new FormData(form))))) form.reset();
  };
  const shown = jobs.filter((j) => `${j.company} ${j.role}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <main>
      <header>
        <h1>Job Tracker</h1>
        <input type="search" placeholder="Search company or role" value={query} onChange={(e) => setQuery(e.target.value)} />
      </header>
      <form className="add" onSubmit={add}>
        <input name="company" placeholder="Company" required />
        <input name="role" placeholder="Role" required />
        <input name="location" placeholder="Location" />
        <input name="link" type="url" placeholder="Job link" />
        <select name="status">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <button>Add job</button>
      </form>
      {error && <p role="alert">{error}</p>}
      <div className="board">
        {STATUSES.map((status) => {
          const list = shown.filter((j) => j.status === status);
          return (
            <section key={status} data-status={status}>
              <h2>{status} <span>{list.length}</span></h2>
              {list.map((job) => <Card key={job.id} job={job} run={run} />)}
              {!list.length && <p className="empty">No jobs here</p>}
            </section>
          );
        })}
      </div>
    </main>
  );
}

function Card({ job, run }) {
  const [items, setItems] = useState(null);
  const load = async () => setItems(await api(`/${job.id}/activity`));

  const addNote = async (e) => {
    e.preventDefault();
    const form = e.target;
    if (await run(() => api(`/${job.id}/activity`, 'POST', { text: form.text.value }))) {
      form.reset();
      run(load);
    }
  };

  return (
    <article>
      <h3>{job.role}</h3>
      <p>{job.company}{job.location && `, ${job.location}`}</p>
      {job.applied_on && <p>Applied {job.applied_on}</p>}
      {/^https?:\/\//.test(job.link) && <a href={job.link} target="_blank" rel="noreferrer">View posting</a>}
      <select aria-label="Status" value={job.status}
        onChange={(e) => run(async () => {
          await api(`/${job.id}`, 'PATCH', { status: e.target.value });
        })}>
        {STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
      <button onClick={() => (items ? setItems(null) : run(load))}>{items ? 'Hide notes' : 'Notes'}</button>
      <button onClick={() => window.confirm('Delete this job?') && run(() => api(`/${job.id}`, 'DELETE'))}>Delete</button>
      {items && (
        <>
          <form onSubmit={addNote}><input name="text" placeholder="Add a note" required maxLength="2000" /><button>Save</button></form>
          <ul>{items.map((a) => <li key={a._id}>{a.text} <small>{new Date(a.createdAt).toLocaleDateString()}</small></li>)}</ul>
        </>
      )}
    </article>
  );
}
