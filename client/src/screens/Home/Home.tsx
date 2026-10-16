import "./Home.css"
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import { toggleMobileModal, toggleLogInModal } from "../../app/uiSlice";
import { createSavedJob, verifyUser, errorLog } from "../../services/users";
import { getJobs } from "../../services/jobs";
import type { Job } from "../../services/userApi";
import MessageModal from "../../components/MessageModal/MessageModal";
import Layout from "../../components/Layout/Layout";
import moment from "moment";
import type { CSSProperties } from "react";
import { useGetCurrentUserQuery } from "../../services/userApi";


export default function Home() {
  const dispatch = useDispatch();
  const { data: user, refetch: refetchUser } = useGetCurrentUserQuery();

  const isMobileModalOpen = useSelector((state: RootState) => state.ui?.isMobileModalOpen);
  const logInModalOpen = useSelector((state: RootState) => state.ui?.logInModalOpen);


  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobDescription, setJobDescription] = useState<Job>({} as Job)
  const [isDisabled, setIsDisabled] = useState<CSSProperties>({})

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const resp = await getJobs();
        if (resp) {
          resp.sort((a: Job, b: Job) => {
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
          });
        }
        setJobs(resp);
      } catch (error) {
        await errorLog({
          error_message: `getJobs home.tsx: ${error instanceof Error ? error.message : 'Unknown error'}`,
          user: user ? user.id.toString() : ''
        });
      }
    }
    fetchJobs()
  }, [user])

  const handleClick = (job: Job) => {
    setJobDescription(job)
    setIsDisabled({})
    dispatch(toggleMobileModal(true))
  }

  const handleSaveJob = async (job: Job) => {
    try {
      if (user) {
        const resp = await verifyUser();
        if (resp) {
          const saved = await createSavedJob({
            user: user.id.toString(),
            job_id: job.id.toString()
          });
          if (saved) {
            refetchUser();
          }
        }
      } else {
        dispatch(toggleMobileModal(false));
        dispatch(toggleLogInModal(!logInModalOpen));
      }
    } catch (error) {
      await errorLog({
        error_message: `handleSaveJob home.tsx: ${error instanceof Error ? error.message : 'Unknown error'}`,
        user: user ? user.id.toString() : ''
      });
    }
  };

  if (!jobs || jobs.length === 0) {
    return (
      <Layout >
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', fontSize: '1.2rem', color: '#666' }}>
          <div className="loader"></div>
        </div>
      </Layout>
    );
  }

  const renderJobDetailsContent = (currentJob: Job) => {
    const isPostOwner = user && currentJob?.user ? user.id.toString() === currentJob.user.id.toString() : false;
    const isJobAlreadySaved = user?.saved_jobs?.some(job => job.id === currentJob.id);

    return (
      <div className="parent-details">
        <div className="div-details">
          <p className="p-title">{currentJob.title}</p>
          <div className="div-profile">
            <div>
              {currentJob?.user?.profile_picture && currentJob.user.profile_picture.trim() !== "" ? (
                <img
                  src={`${process.env.REACT_APP_WS_PREFIX}/${currentJob.user.profile_picture}`}
                  alt="User profile"
                  className="user-pic"
                />
              ) : (
                <img
                  src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png"
                  alt="Default avatar"
                  className="user-pic"
                />
              )}
            </div>
            <div className="div-username">
              <p className="p-username">{currentJob.user?.email}</p>
              <p className="p-joineddate">
                Joined {moment(currentJob.created_at).format('MMM D, YYYY')}
              </p>
            </div>
          </div>
          <p className="p-pay">pay: ${currentJob.pay}</p>
          <p>{`${currentJob.city}, ${currentJob.state}`}</p>
        </div>
        <hr />
        <div className="description-div">
          <p>{currentJob.description}</p>
        </div>

        {!isPostOwner && (
          <div className="div-btn">
            <MessageModal
              jobId={currentJob?.id?.toString() || ""}
            />
            {isJobAlreadySaved ? (
              <button
                className="msg-btn"
                disabled
                style={{ backgroundColor: '#cccccc', cursor: 'not-allowed', opacity: '0.7', color: '#666666', border: 'none' }}
              >
                Saved <i className="fa fa-bookmark-o"></i>
              </button>
            ) : (
              <button
                className="msg-btn"
                onClick={() => handleSaveJob(currentJob)}
                style={isDisabled}
              >
                Save <i className="fa fa-bookmark-o"></i>
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  const directActiveJob = (jobDescription && jobDescription.user) ? jobDescription : jobs[0];

  return (
    <Layout >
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
              <hr style={{ width: "90%" }} />
            </div>
          ))}
        </div>

        <div className="job-details-div">
          {directActiveJob && directActiveJob.user ? renderJobDetailsContent(directActiveJob) : null}
        </div>

        {isMobileModalOpen && directActiveJob && (
          <div className="mobile-detail-modal-overlay" onClick={() => dispatch(toggleMobileModal(false))}>
            <div className="mobile-detail-modal-content" onClick={(e) => e.stopPropagation()}>
              <button className="mobile-close-btn" onClick={() => dispatch(toggleMobileModal(false))}>X Close</button>
              <div className="mobile-modal-scroll-body">
                {renderJobDetailsContent(directActiveJob)}
              </div>
            </div>
          </div>
        )}

      </div>
    </Layout>
  );
}
