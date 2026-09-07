import "./Job.css"
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getJob } from "../../services/jobs";
import { errorLog } from "../../services/users";
import Layout from "../../components/Layout/Layout";
import MessageModal from "../../components/MessageModal/MessageModal";

export default function Job({ userLocation, user, setUser, setTrigger }) {
  const { id } = useParams();
  const [job, setJob] = useState({})
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const resp = await getJob(id);
        if (resp) {
          setJob(resp);
          setLoading(false)
        }
      } catch (error) {
        await errorLog({ error_message: `getJob: ${error.message}`, user: user.id })
      }
    }
    fetchJobs()
  }, [])

  return (
    <Layout location={userLocation} user={user} setUser={setUser} setTrigger={setTrigger}>
      {loading ?
        null
        :
        <div className="job-parent-div">
          <div>
            <p className="job-title-p">{job && job.title}</p>
            <div className="user-info">
              <div>{
                job && job.user && job.user.profile_picture ? <img src={`${process.env.REACT_APP_WS_PREFIX}/${job.user.profile_picture}`} alt="user-pic" className="user-pic" /> :
                  <img src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png" alt="user-pic" className="profile-pic" />
              }
              </div>
              <div>
                <p>{job.username}</p>
                {job && (
                  <p className="post-date">
                    Posted: {new Date(job.created_at).toLocaleDateString(undefined, {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </p>
                )}

              </div>
            </div>
            <p>pay: ${job.pay}</p>
            <p>{`${job.city}, ${job.state}`}</p>
          </div>
          <hr />
          <div>
            <p>{job.description}</p>
          </div>
          <div className="btn-div">
            {job.user && job.user.id === user.id ?
              ""
              :
              <MessageModal job={job.id} user={user} />
            }
          </div>
        </div>
      }
    </Layout>
  )
}
