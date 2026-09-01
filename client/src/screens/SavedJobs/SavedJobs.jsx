import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { deleteSavedJob, getSavedJobs } from "../../services/users"
import { putJob } from "../../services/jobs";
import Layout from "../../components/Layout/Layout"
import moment from "moment";
import "./SavedJobs.css"

export default function SavedJobs({ userLocation, user, setUser, userId, dateJoined, jobs, descriptionText, userPic, setTrigger, setHome }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [savedJob, setSavedJob] = useState([])
  const [render, setRerender] = useState(false)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const resp = await getSavedJobs(id);
        setSavedJob(resp.reverse())
      } catch (error) {
        console.error("An error occurred:", error.message);
      }

    };
    fetchUser();
  }, [id, render])

  const handleDelete = async (id, jobId) => {
    try {
      await Promise.all([deleteSavedJob(id), putJob(jobId, { is_saved: false })]);
      setRerender(!render)
      setTrigger(prev => !prev)
      setHome(prev => !prev)
    } catch (error) {
      console.error("An error occurred:", error.message);
    }
  }

  const handleClick = (id) => {
    navigate(`/job/${id}`);
  }


  return (
    <Layout location={userLocation} user={user} setUser={setUser} userId={userId} dateJoined={dateJoined} jobs={jobs} descriptionText={descriptionText} userPic={userPic}>
      <div className="main-div">
        <p className="p-saved-jobs">Saved Jobs</p>
        {!savedJob.length ?
          <p className="p-no-jobs">No saved jobs currently</p>
          :
          savedJob.map((job) => (
            <>
              <div className="card-div">
                <div className="saved-jobs-userpic">{
                  job.user.profile_picture ?
                    <img src={`${process.env.REACT_APP_WS_PREFIX}/${user.profile_picture}`} alt="user-pic" className="user-pic" />
                    :
                    <img src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png" alt="user-pic" className="user-pic" />
                }
                </div>
                <div className="saved-jobs-div" onClick={() => handleClick(job.job_id)}>
                  <p className="p-job-title">{job.title}</p>
                  <p className="p-job-city">{job.city}, {job.state}</p>
                  <p className="p-job-date">{`Saved on ${moment(job.saved_at).format('LL')}`}</p>
                </div>
                <div className="trash-div">
                  <i class="fa fa-trash-o" onClick={() => handleDelete(job.id, job.job_id)}></i>
                </div>
              </div>
              <hr width="90%" className="hr-jobs" />
            </>
          ))}
      </div>
    </Layout>
  )
}
