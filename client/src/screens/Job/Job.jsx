import "./Job.css"
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getJob } from "../../services/jobs";
import { verifyUser } from "../../services/users";
import Layout from "../../components/Layout/Layout";
import MessageModal from "../../components/MessageModal/MessageModal";

export default function Job({ userLocation, user, setUser, userId, dateJoined, setTrigger, trigger, userPic }) {
  const { id } = useParams();
  const [logIn, setLogIn] = useState(false)
  const [job, setJob] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const verify = await verifyUser(userId);
        if (verify) {
          setLogIn(true)
        } else {
          setLogIn(false)
        }
        setTrigger((prev) => !prev)
        const resp = await getJob(id);
        console.log(resp)
        setJob(resp);
        setLoading(false)
      } catch (error) {
        console.error("An error occurred:", error.message);
      }
    }
    fetchJobs()
  }, [])

  return (
    <Layout location={userLocation} user={user} setUser={setUser} userId={userId} dateJoined={dateJoined} setTrigger={setTrigger} userPic={userPic}>

      <div className="job-parent-div">
        <div>
          <p className="job-title-p">{job && job.title}</p>
          <div className="user-info">
            <div>
              <img src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png" alt="user-pic" className="profile-pic" />
            </div>
            <div>
              <p>{job.username}</p>
              {dateJoined ? <p>Joined {(dateJoined)}</p>
                :
                <p>Joined {job.date_joined}</p>
              }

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
          {user.id === job.user ?
            ""
            :
            loading ?
              ""
              :
              logIn && <MessageModal userId={userId} job={job} user={user} />
          }
        </div>
      </div>

    </Layout>
  )
}
