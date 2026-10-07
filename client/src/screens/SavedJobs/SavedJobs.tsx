import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { deleteSavedJob, getSavedJobs, errorLog } from "../../services/users"
import type { User, Location, Job } from "../../App";
import Layout from "../../components/Layout/Layout"
import moment from "moment";
import "./SavedJobs.css"

interface SaveJobsProps {
  userLocation: Location | null;
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  setTrigger: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function SavedJobs({ userLocation, user, setUser, setTrigger }: SaveJobsProps) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [savedJob, setSavedJob] = useState<Job[]>([])
  const [render, setRerender] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (!id) return
      try {
        const resp = await getSavedJobs(id);
        if (resp) {
          setSavedJob(resp.reverse())
        }
      } catch (error: unknown) {
        await errorLog({
          error_message: `getSavedJobs SavedJobs.tsx: ${error instanceof Error ? error.message : 'Unknown error'}`,
          user: id ? id : ""
        });
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id, render])

  const handleDelete = async (id: string) => {
    try {
      const resp = await deleteSavedJob(id)
      if (resp) {
        setRerender(prev => !prev)
        setTrigger(prev => !prev)
      }
    } catch (error: unknown) {
      await errorLog({
        error_message: `deleteSavedJob SavedJobs.tsx: ${error instanceof Error ? error.message : 'Unknown error'}`,
        user: id ? id : ""
      });
    }
  }

  const handleClick = (id: string) => {
    navigate(`/job/${id}`);
  }


  return (
    <Layout userLocation={userLocation} user={user} setUser={setUser}>
      <div className="main-div">
        <p className="p-saved-jobs">Saved Jobs</p>
        {loading ? <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '20vh' }}>
          <div className="loader"></div>
        </div> :
          !savedJob.length ?
            <p className="p-no-jobs">No saved jobs currently</p>
            :
            savedJob.map((job) => (
              <>
                <div key={job.id} className="card-div">
                  <div className="saved-jobs-userpic">{
                    job.user.profile_picture ?
                      <img src={`${process.env.REACT_APP_WS_PREFIX}/${job.user.profile_picture}`} alt="user-pic" className="user-pic" />
                      :
                      <img src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png" alt="user-pic" className="user-pic" />
                  }
                  </div>
                  <div className="saved-jobs-div" onClick={() => handleClick(job.id.toString())}>
                    <p className="p-job-title">{job.title}</p>
                    <p className="p-job-city">{job.city}, {job.state}</p>
                    <p className="p-job-date">{`Saved on ${moment(job.saved_at).format('LL')}`}</p>
                  </div>
                  <div className="trash-div">
                    <i className="fa fa-trash-o" onClick={() => handleDelete(job.id.toString())}></i>
                  </div>
                </div>
                <hr className="hr-jobs" style={{ width: '90%' }} />
              </>
            ))}
      </div>
    </Layout>
  )
}
