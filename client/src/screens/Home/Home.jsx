import "./Home.css"
import { useEffect, useState } from "react";
import { createSavedJob, verifyUser, errorLog } from "../../services/users";
import { getJobs, putJob } from "../../services/jobs";
import MessageModal from "../../components/MessageModal/MessageModal";
import Layout from "../../components/Layout/Layout";
import moment from "moment";

export default function Home({ userLocation, user, setUser, setTrigger, trigger }) {
  const [jobs, setJobs] = useState([]);
  const [jobDescription, setJobDescription] = useState('')
  const [logInModal, setLogInModal] = useState(false)
  const [savedMessage, setSavedMessage] = useState('')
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
        await errorLog({ error_message: `${error.message}`, user: user.id })
      }
    }
    fetchJobs()
  }, [render, trigger])

  const handleClick = (job) => {
    setJobDescription(job)
    setSavedMessage('')
    setIsDisabled({})
  }

  const handleSaveJob = async (job) => {
    try {
      if (user) {
        const resp = await verifyUser(user.id);
        if (resp) {
          await createSavedJob({
            user: user.id,
            job_id: job.id
          });
          setSavedMessage('Job saved successfully.')
          setIsDisabled({ backgroundColor: '#cccccc', cursor: 'not-allowed', opacity: '0.7', color: '#666666', border: 'none' })
          setRender(!render)
        }
      } else {
        setLogInModal(!logInModal)
      }
    } catch (error) {
      await errorLog({ error_message: `${error.message}`, user: user.id })
    }
  }

  return (
    <Layout location={userLocation} user={user} setUser={setUser} setTrigger={setTrigger} logInModal={logInModal} setLogInModal={setLogInModal} setRender={setRender} >
      <div className="home-flex-container">
        <div className="job-title">
          {jobs.map((job) => (
            <div className="card" key={job.id} onClick={() => handleClick(job)}>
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
                    {
                      jobDescription.user.profile_picture ? <img src={`${process.env.REACT_APP_WS_PREFIX}/${jobDescription.user.profile_picture}`} alt="user-pic" className="user-pic" />
                        :

                        <img src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png" alt="user-pic" className="user-pic" />
                    }
                  </div>
                  <div className="div-username">
                    <p className="p-username">{jobDescription && jobDescription.user.email}</p>
                    {<p className="p-joineddate">
                      Joined {new Date(jobDescription.created_at).toLocaleDateString(undefined, {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </p>}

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
                {user && user.id === jobDescription.user.id ? ""
                  :
                  <>
                    <MessageModal job={jobDescription} jobId={jobDescription.id} location={userLocation} user={user} setUser={setUser} setTrigger={setTrigger} setLogInModal={setLogInModal} />
                    {user && user.saved_jobs ? user.saved_jobs.some(job => job.id === jobDescription.id) ?
                      <button className="msg-btn" onClick={() => handleSaveJob(jobDescription)} disabled style={{ backgroundColor: '#cccccc', cursor: 'not-allowed', opacity: '0.7', color: '#666666', border: 'none' }}>Saved <i class="fa fa-bookmark-o"></i></button>
                      :
                      <button className="msg-btn" onClick={() => handleSaveJob(jobDescription)} style={isDisabled}>Save <i className="fa fa-bookmark-o"></i></button>
                      :
                      <button className="msg-btn" onClick={() => handleSaveJob(jobDescription)} style={isDisabled}>Save <i className="fa fa-bookmark-o"></i></button>
                    }
                  </>
                }


                <p className="saved-job-message">{savedMessage}</p>
              </div>
            </>
            :
            jobs[0] &&
            <>
              <div className="div-details">
                <p className="p-title">{jobs[0].title}</p>
                <div className="div-profile">
                  <div>
                    {
                      jobs[0] && jobs[0].user.profile_picture ? <img src={`${process.env.REACT_APP_WS_PREFIX}/${jobs[0].user.profile_picture}`} alt="user-pic" className="user-pic" />
                        :

                        <img src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png" alt="user-pic" className="user-pic" />
                    }
                  </div>
                  <div className="div-username">
                    <p className="p-username">{jobs[0] && jobs[0].user.email}</p>
                    {<p className="p-joineddate">
                      Joined: {new Date(jobs[0].created_at).toLocaleDateString(undefined, {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </p>}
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
                {user && user.id === jobs[0].user.id ?
                  "" :
                  <><MessageModal jobId={jobs[0].id} job={jobDescription} location={userLocation} user={user} setUser={setUser} setTrigger={setTrigger} setLogInModal={setLogInModal} />
                    {user && user.saved_jobs ? user.saved_jobs.some(job => job.id === jobs[0].id) ?
                      <button className="msg-btn" disabled onClick={() => handleSaveJob(jobs[0])} style={{ backgroundColor: '#cccccc', cursor: 'not-allowed', opacity: '0.7', color: '#666666', border: 'none' }}>Saved  <i class="fa fa-bookmark-o"></i></button>
                      :
                      <button className="msg-btn" onClick={() => handleSaveJob(jobs[0])} style={isDisabled}>Save <i className="fa fa-bookmark-o"></i></button>
                      :
                      <button className="msg-btn" onClick={() => handleSaveJob(jobs[0])} style={isDisabled}>Save <i className="fa fa-bookmark-o"></i></button>
                    }
                  </>
                }



                <p className="saved-job-message">{savedMessage}</p>
              </div>
            </>

          }
        </div>
      </div>
    </Layout>
  )
}
