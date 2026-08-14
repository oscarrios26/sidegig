import "./Home.css"
import { savedJobs } from "../../services/users";
import { getJobs, putJob } from "../../services/jobs";
import { useEffect, useState } from "react";
import { verifyUser } from "../../services/users";
import MessageModal from "../../components/MessageModal/MessageModal";
import Layout from "../../components/Layout/Layout";
import moment from "moment";

export default function Home({ userLocation, user, setUser, userId, dateJoined, setTrigger, userPic }) {
  const [jobs, setJobs] = useState([]);
  const [jobDescription, setJobDescription] = useState('')
  const [logInModal, setLogInModal] = useState(false)
  const [message, setMessage] = useState('')
  const [isDisabled, setIsDisabled] = useState({})
  const [render, setRender] = useState(false)

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const resp = await getJobs();
        resp.sort((a, b) => {
          return new Date(b.created_at) - new Date(a.created_at);
        });
        setJobs(resp);
      } catch (error) {
        console.error("An error occurred:", error.message);
      }
    }
    fetchJobs()
  }, [render])

  const handleClick = (job) => {
    setJobDescription(job)
    setMessage('')
    setIsDisabled({})
  }

  const handleSaveJob = async (job) => {
    try {
      if (userId) {
        const resp = await verifyUser(userId);
        if (resp) {
          await Promise.all([savedJobs({
            ...job,
            mainUserId: userId,
            jobId: job.id
          }), putJob(job.id, { is_saved: true })]);
          setMessage('Job saved successfully.')
          setIsDisabled({ backgroundColor: '#cccccc', cursor: 'not-allowed', opacity: '0.7', color: '#666666', border: 'none' })
          setRender(!render)
        }
      } else {
        setLogInModal(!logInModal)
      }
    } catch (error) {
      console.error("An error occurred:", error.message);
    }
  }

  return (
    <Layout location={userLocation} user={user} setUser={setUser} userId={userId} dateJoined={dateJoined} setTrigger={setTrigger} logInModal={logInModal} setLogInModal={setLogInModal} setRender={setRender} userPic={userPic}>
      <div className="home-flex-container">
        <div className="job-title">
          {jobs.map((job) => (
            <div className="card" onClick={() => handleClick(job)}>
              <div className="title">{job.title}</div>
              <h4 className="pay">${job.pay}</h4>
              <div className="location-div">
                <p>{job.city}, {job.state}</p>
                <p className="timestamp">{moment(job.created_at).fromNow()}</p>
              </div>
              <hr width="90%" />
            </div>
          ))}
        </div>
        <div className="job-details-div">
          {jobDescription ?
            <>
              <div className="div-details">
                <p className="p-title">{jobDescription.title}</p>
                <div className="div-profile">
                  <div>
                    <img src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png" alt="user-pic" className="user-pic" />
                  </div>
                  <div className="div-username">
                    <p className="p-username">{jobDescription.username}</p>
                    {dateJoined ? <p className="p-joineddate">Joined {(dateJoined)}</p>
                      :
                      <p className="p-joineddate">Joined {jobDescription.date_joined}</p>
                    }

                  </div>
                </div>
                <p className="p-pay">pay: ${jobDescription.pay}</p>
                <p>{`${jobDescription.city}, ${jobDescription.state}`}</p>
              </div>
              <hr />
              <div className="description-div">
                <p>{jobDescription.description}</p>
              </div>
              <div className="div-btn">
                <MessageModal userId={userId} job={jobDescription} location={userLocation} user={user} setUser={setUser} dateJoined={dateJoined} setTrigger={setTrigger} />
                {user ? jobDescription.is_saved ?
                  <button className="msg-btn" onClick={() => handleSaveJob(jobDescription)} disabled style={{ backgroundColor: '#cccccc', cursor: 'not-allowed', opacity: '0.7', color: '#666666', border: 'none' }}>Saved <i class="fa fa-bookmark-o"></i></button>
                  :
                  <button className="msg-btn" onClick={() => handleSaveJob(jobDescription)} style={isDisabled}>Save <i class="fa fa-bookmark-o"></i></button>
                  :
                  <button className="msg-btn" onClick={() => handleSaveJob(jobDescription)} style={isDisabled}>Save <i class="fa fa-bookmark-o"></i></button>
                }

                <p className="saved-job-message">{message}</p>
              </div>
            </>
            :
            jobs[0] &&
            <>
              <div className="div-details">
                <p className="p-title">{jobs[0].title}</p>
                <div className="div-profile">
                  <div>
                    <img src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png" alt="user-pic" className="user-pic" />
                  </div>
                  <div className="div-username">
                    <p className="p-username">{jobs[0].username}</p>
                    {dateJoined ? <p className="p-joineddate">Joined {(dateJoined)}</p>
                      :
                      <p className="p-joineddate">Joined {jobs[0].date_joined}</p>
                    }
                  </div>
                </div>
                <p className="p-pay">pay: ${jobs[0].pay}</p>
                <p>{`${jobs[0].city}, ${jobs[0].state}`}</p>
              </div>
              <hr />
              <div className="description-div">
                <p>{jobs[0].description}</p>
              </div>
              <div className="div-btn">
                <MessageModal userId={userId} jobId={jobs[0].id} job={jobDescription} location={userLocation} user={user} setUser={setUser} dateJoined={dateJoined} setTrigger={setTrigger} />
                {user ? jobs[0].is_saved ?
                  <button className="msg-btn" disabled onClick={() => handleSaveJob(jobs[0])} style={{ backgroundColor: '#cccccc', cursor: 'not-allowed', opacity: '0.7', color: '#666666', border: 'none' }}>Saved  <i class="fa fa-bookmark-o"></i></button>
                  :
                  <button className="msg-btn" onClick={() => handleSaveJob(jobs[0])} style={isDisabled}>Save <i class="fa fa-bookmark-o"></i></button>
                  :
                  <button className="msg-btn" onClick={() => handleSaveJob(jobs[0])} style={isDisabled}>Save <i class="fa fa-bookmark-o"></i></button>
                }
                <p className="saved-job-message">{message}</p>
              </div>
            </>

          }
        </div>
      </div>
    </Layout>
  )
}
