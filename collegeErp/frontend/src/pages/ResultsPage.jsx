import { useEffect, useMemo, useState } from 'react';
import { ArrowDownWideNarrow, ArrowUpWideNarrow, Award, BookOpen, CheckCircle2, Users } from 'lucide-react';
import { api, listItems } from '../api/services.js';
import { getErrorMessage } from '../api/http.js';
import { useAuth } from '../context/AuthContext.jsx';
import { EmptyState, ErrorState, LoadingState, PageTitle, StatusBadge } from '../components/common.jsx';

export function ResultsPage() {
  const { user } = useAuth();
  const student = user?.role === 'STUDENT';
  const admin = user?.role === 'ADMIN';
  const faculty = user?.role === 'FACULTY';
  const [exams,setExams]=useState([]),[sessions,setSessions]=useState([]),[selectedExam,setSelectedExam]=useState(''),[results,setResults]=useState([]),[roster,setRoster]=useState([]);
  const [departmentId,setDepartmentId]=useState(''),[courseId,setCourseId]=useState('');
  const [loading,setLoading]=useState(true),[error,setError]=useState(''),[sort,setSort]=useState('desc'),[query,setQuery]=useState('');

  async function loadMine(){
    setLoading(true);setError('');
    try{setResults(listItems(await api.exams.mine()));}
    catch(e){setError(getErrorMessage(e));}
    finally{setLoading(false);}
  }
  useEffect(()=>{
    if(student){loadMine();return;}
    setLoading(true);
    Promise.all([api.exams.list(),api.exams.sessions()])
      .then(([examData,sessionData])=>{
        const available=listItems(examData);
        setExams(faculty?available.filter(exam=>exam.status==='PUBLISHED'):available);
        setSessions(listItems(sessionData));
      })
      .catch(e=>setError(getErrorMessage(e)))
      .finally(()=>setLoading(false));
  },[student,faculty]);

  const sessionByExam=useMemo(()=>{
    const map=new Map();
    sessions.forEach(session=>(session.exams||[]).forEach(exam=>map.set(String(exam.examId),session)));
    return map;
  },[sessions]);
  const departmentOptions=useMemo(()=>[...new Map(sessions.map(session=>[
    String(session.departmentId),{id:String(session.departmentId),name:session.departmentName},
  ])).values()],[sessions]);
  const courseOptions=useMemo(()=>[
    ...new Map(sessions
      .filter(session=>!departmentId||String(session.departmentId)===departmentId)
      .map(session=>[String(session.courseId),{id:String(session.courseId),name:session.courseName}])).values(),
  ],[sessions,departmentId]);
  const filteredExams=useMemo(()=>exams.filter(exam=>{
    if(!admin)return true;
    const session=sessionByExam.get(String(exam.examId));
    return session&&(!departmentId||String(session.departmentId)===departmentId)&&(!courseId||String(session.courseId)===courseId);
  }),[exams,admin,sessionByExam,departmentId,courseId]);

  function clearSelection(){
    setSelectedExam('');
    setResults([]);
    setRoster([]);
    setQuery('');
  }

  async function selectExam(id){
    setSelectedExam(id);setQuery('');
    if(!id){setResults([]);setRoster([]);return;}
    setLoading(true);setError('');
    try{
      const [saved,eligible]=await Promise.all([api.exams.results(id),api.exams.roster(id)]);
      setResults(listItems(saved));setRoster(listItems(eligible));
    }catch(e){setError(getErrorMessage(e));}
    finally{setLoading(false);}
  }

  const sorted=useMemo(()=>[...results]
    .filter(r=>!query||`${r.studentName} ${r.enrollmentNumber} ${r.grade}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a,b)=>sort==='asc'?Number(a.obtainedMarks)-Number(b.obtainedMarks):Number(b.obtainedMarks)-Number(a.obtainedMarks)),[results,sort,query]);

  const resultStats=useMemo(()=>{
    const count=results.length;
    const passed=results.filter(r=>r.passed===true).length;
    const average=count?results.reduce((sum,r)=>sum+Number(r.percentage||0),0)/count:0;
    const highest=count?Math.max(...results.map(r=>Number(r.percentage||0))):0;
    return {eligible:roster.length,entered:count,passed,failed:count-passed,average,highest};
  },[results,roster]);

  const groups=student?Object.values(results.reduce((acc,r)=>{
    const key=r.sessionId?`session-${r.sessionId}`:`exam-${r.examId}`;
    (acc[key]??={name:r.sessionName||r.examName,rows:[]}).rows.push(r);
    return acc;
  },{})):[];

  return <div className="page-content">
    <PageTitle eyebrow="Assessment & evaluation"
      title={student?'My results':admin?'Result management':'Faculty result overview'}
      description={student?'View your published subject-wise marks and overall performance.':admin?'Review subject-wise submissions, monitor class performance and inspect published results.':'View students enrolled in each assigned examination, review marks and monitor class performance.'}/>
    {!student&&<section className="panel p-3 mb-3">
      <div className="row g-3 align-items-end">
        {admin&&<>
          <div className="col-lg-2"><label className="form-label">Department</label>
            <select className="form-select" value={departmentId} onChange={e=>{setDepartmentId(e.target.value);setCourseId('');clearSelection();}}>
              <option value="">All departments</option>{departmentOptions.map(option=><option key={option.id} value={option.id}>{option.name}</option>)}
            </select>
          </div>
          <div className="col-lg-2"><label className="form-label">Course</label>
            <select className="form-select" value={courseId} disabled={!departmentId} onChange={e=>{setCourseId(e.target.value);clearSelection();}}>
              <option value="">All courses</option>{courseOptions.map(option=><option key={option.id} value={option.id}>{option.name}</option>)}
            </select>
          </div>
        </>}
        <div className={admin?'col-lg-3':'col-lg-6'}><label className="form-label">Examination / subject</label>
          <select className="form-select" value={selectedExam} onChange={e=>selectExam(e.target.value)}>
            <option value="">Choose examination…</option>
            {filteredExams.map(e=><option key={e.examId} value={e.examId}>{e.sessionName||e.examName} · {e.subjectName} · {e.courseName||''} · {e.examDate||''}</option>)}
          </select>
        </div>
        <div className={admin?'col-lg-3':'col-lg-4'}><label className="form-label">Find student</label><input className="form-control" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name or enrollment number" disabled={!selectedExam}/></div>
        <div className="col-lg-2"><button className="button button-secondary w-100" disabled={!selectedExam} onClick={()=>setSort(v=>v==='asc'?'desc':'asc')}>{sort==='asc'?<ArrowUpWideNarrow size={16}/>:<ArrowDownWideNarrow size={16}/>} Marks {sort==='asc'?'Low to high':'High to low'}</button></div>
      </div>
    </section>}
    {loading?<LoadingState label="Loading results…"/>:error?<ErrorState error={error} retry={student?loadMine:()=>selectExam(selectedExam)}/>:null}
    {!loading&&!error&&(student?groups.length===0:!selectedExam)?<section className="panel"><EmptyState title={faculty&&!filteredExams.length?'No published results yet':'No results to display'} text={student?'Your published results will appear here after Admin releases the session.':faculty&&!filteredExams.length?'Faculty result review will be available after Admin publishes the examination session.':'Choose a subject examination to view the class result and performance statistics.'}/></section>:null}
    {!loading&&!error&&!student&&selectedExam&&<section className="stats-grid mb-3">
      <article className="stat-card mini-stat"><div className="stat-label"><Users size={14}/> Enrolled students</div><div className="stat-value">{resultStats.eligible}</div></article>
      <article className="stat-card mini-stat"><div className="stat-label"><BookOpen size={14}/> Marks entered</div><div className="stat-value">{resultStats.entered} / {resultStats.eligible}</div></article>
      <article className="stat-card mini-stat"><div className="stat-label"><CheckCircle2 size={14}/> Passed</div><div className="stat-value">{resultStats.passed}</div></article>
      <article className="stat-card mini-stat"><div className="stat-label"><Award size={14}/> Average percentage</div><div className="stat-value">{resultStats.average.toFixed(1)}%</div></article>
    </section>}
    {!loading&&!error&&!student&&selectedExam&&<section className="panel p-3 mb-3">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
        <div><h2 className="h5 mb-1">{exams.find(e=>String(e.examId)===String(selectedExam))?.subjectName||'Subject examination'} — student performance</h2><p className="small text-muted mb-0">Pass: {resultStats.passed} · Fail: {resultStats.failed} · Highest: {resultStats.highest.toFixed(2)}%</p></div>
        <StatusBadge value={`${resultStats.eligible?Math.round(resultStats.entered/resultStats.eligible*100):0}% MARKS ENTERED`}/>
      </div>
      {results.length===0?<EmptyState title="No marks entered yet" text="Student marks will appear here after the faculty member saves them."/>:
      <div className="table-responsive"><table className="table app-table align-middle mb-0"><thead><tr><th>#</th><th>Student</th><th>Enrollment number</th><th>Obtained marks</th><th>Percentage</th><th>Grade</th><th>Result</th><th>Remarks</th></tr></thead><tbody>
        {sorted.map((r,i)=><tr key={r.resultId}><td>{i+1}</td><td className="student-name-cell">{r.studentName}</td><td>{r.enrollmentNumber}</td><td className="fw-semibold">{r.obtainedMarks} / {r.maxMarks}</td><td>{Number(r.percentage||0).toFixed(2)}%</td><td><StatusBadge value={r.grade||'—'}/></td><td><StatusBadge value={r.passed?'PASSED':'FAILED'}/></td><td>{r.remarks||'—'}</td></tr>)}
      </tbody></table></div>}
    </section>}
    {!loading&&!error&&student&&groups.map((group,i)=>{
      const total=group.rows.reduce((n,r)=>n+Number(r.obtainedMarks||0),0),max=group.rows.reduce((n,r)=>n+Number(r.maxMarks||0),0),avg=group.rows.length?total/group.rows.length:0,pct=max?total/max*100:0,passed=group.rows.every(r=>r.passed);
      return <section className="panel p-3 mb-3" key={`${group.name}-${i}`}>
        <div className="d-flex justify-content-between align-items-start flex-wrap mb-3"><div><div className="eyebrow">PUBLISHED EXAMINATION</div><h2 className="h4 mb-1">{group.name}</h2><p className="text-muted small mb-0">{group.rows[0]?.departmentName||''} · {group.rows[0]?.courseName||''}</p></div><StatusBadge value={passed?'PASSED':'FAILED'}/></div>
        <div className="stats-grid mb-3"><article className="stat-card mini-stat"><div className="stat-label">Total marks</div><div className="stat-value">{total.toFixed(2)} / {max.toFixed(2)}</div></article><article className="stat-card mini-stat"><div className="stat-label">Percentage</div><div className="stat-value">{pct.toFixed(2)}%</div></article><article className="stat-card mini-stat"><div className="stat-label">Average / subject</div><div className="stat-value">{avg.toFixed(2)}</div></article><article className="stat-card mini-stat"><div className="stat-label">Subjects</div><div className="stat-value">{group.rows.length}</div></article></div>
        <div className="table-responsive"><table className="table app-table align-middle"><thead><tr><th>Subject</th><th>Obtained / Max</th><th>Percentage</th><th>Grade</th><th>Outcome</th><th>Remarks</th></tr></thead><tbody>{group.rows.map(r=><tr key={r.resultId}><td className="student-name-cell">{r.subjectName||r.examName}</td><td>{r.obtainedMarks} / {r.maxMarks}</td><td>{Number(r.percentage||0).toFixed(2)}%</td><td><StatusBadge value={r.grade||'—'}/></td><td><StatusBadge value={r.passed?'PASSED':'FAILED'}/></td><td>{r.remarks||'—'}</td></tr>)}</tbody></table></div>
      </section>;
    })}
  </div>;
}
export default ResultsPage;
