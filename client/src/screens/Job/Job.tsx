import "./Job.css"
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getJob } from "../../services/jobs";
import { errorLog } from "../../services/users";
import type { User, Location, Job } from "../../App";
import Layout from "../../components/Layout/Layout";
import MessageModal from "../../components/MessageModal/MessageModal";

interface JobProps {
  userLocation: Location | null;
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  setTrigger: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function Job({ userLocation, user, setUser, setTrigger }: JobProps) {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<Job>({} as Job)
  const [loading, setLoading] = useState<boolean>(true);
  const [isMessageFormOpen, setIsMessageFormOpen] = useState<boolean>(false);

  useEffect(() => {
    const fetchJobs = async () => {
      if (!id) return
      try {
        const resp = await getJob(id);
        if (resp) {
          setJob(resp);
        }
      } catch (error: unknown) {
        await errorLog({
          error_message: `getJob Job.tsx: ${error instanceof Error ? error.message : 'Unknown error'}`,
          user: user ? user.id.toString() : ''
        });
      } finally {
        setLoading(false)
      }
    }
    fetchJobs()
  }, [])

  return (
    <Layout userLocation={userLocation} user={user} setUser={setUser} setTrigger={setTrigger}>
      {!loading &&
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
                <p>{job.user.email}</p>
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
            {user && job.user.id !== user.id &&
              <MessageModal user={user} btnStyle={{ padding: '3px 30px' }} jobId={job.id.toString()} />
            }
          </div>
        </div>
      }
    </Layout>
  )
}
