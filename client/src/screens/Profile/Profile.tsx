import "./Profile.css"
import { getUserJob, deleteJob } from "../../services/jobs";
import { createPicture, errorLog } from "../../services/users";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { TailSpin } from "react-loader-spinner";
import type { User, Location, Job } from "../../App"
import Layout from "../../components/Layout/Layout"
import AddAPhotoIcon from '@mui/icons-material/AddAPhoto';
import moment from "moment";
import randomstring from "randomstring"
import AWS from 'aws-sdk'

interface ProfileProps {
  userLocation: Location | null;
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  setTrigger: React.Dispatch<React.SetStateAction<boolean>>;
}


export default function Profile({ userLocation, user, setUser, setTrigger }: ProfileProps) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [profilePic, setProfilePic] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [spin, setSpin] = useState<boolean>(false);
  const [disable, setDisable] = useState<boolean>(true);
  const [disabledStyle, setDisabledStyle] = useState<React.CSSProperties>({ opacity: '0.5' });
  const [render, setRender] = useState<boolean>(false);
  const [retrieving, setRetrieving] = useState<boolean>(false);

  const s3 = new AWS.S3({
    accessKeyId: process.env.REACT_APP_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.REACT_APP_SECRET_ACCESS_KEY || '',
    region: process.env.REACT_APP_REGION || ''
  });

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        if (!id) return;
        const resp = await getUserJob(id);
        if (resp) {
          resp.sort((a: Job, b: Job) => {
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
          });
        }
        setJobs([...resp]);
      } catch (error: unknown) {
        await errorLog({
          error_message: `getUserJob profile.tsx: ${error instanceof Error ? error.message : 'Unknown error'}`,
          user: user ? user.id.toString() : ''
        });
      } finally {
        setRetrieving(false);
      }
    }
    fetchJobs()
  }, [render])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let file = e.target.files && e.target.files[0]
    if (file) {
      setProfilePic(file)
      setFileName(file.name)
      setDisabledStyle({})
      setDisable(false)
    }
  }

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      if (!user) return
      setLoading(true);
      if (user.profile_picture && user.profile_picture.trim() !== "") {
        let deleteParams = {
          Bucket: "sidegig-images",
          Key: `${user.profile_picture}`
        };
        try {
          await s3.deleteObject(deleteParams).promise();
        } catch (s3DeleteError) {
          await errorLog({
            error_message: `s3.deleteObject profile.tsx: ${Error instanceof Error ? Error.message : 'Unknown error'}`,
            user: user ? user.id.toString() : ''
          });
        }
      }
      const string = randomstring.generate({
        length: 12,
        charset: 'alphabetic'
      });

      const newFileName = `${id}-${string}.jpeg`;

      if (!profilePic) {
        return;
      }

      const params = {
        Bucket: 'sidegig-images',
        Key: newFileName,
        Body: profilePic
      };

      const res = await s3.upload(params).promise()
      if (res) {
        const resp = await createPicture(user.id.toString(), {
          profile_picture: newFileName,
        })
        if (resp) {
          setFileName("")
          setDisable(true)
          setDisabledStyle({ opacity: '.5' })
          setTrigger(prev => !prev)
        }
      }
    } catch (error: unknown) {
      await errorLog({
        error_message: `handleSubmit profile.tsx: ${error instanceof Error ? error.message : 'Unknown error'}`,
        user: user ? user.id.toString() : ''
      });
    } finally {
      setLoading(false);
    }

  }

  const handleDelete = async (id: string) => {
    try {
      setSpin(true);
      const resp = await deleteJob(id)
      if (resp) {
        setRender(!render);
      }
    } catch (error) {
      await errorLog({
        error_message: `deleteJob profile.tsx: ${error instanceof Error ? error.message : 'Unknown error'}`,
        user: user ? user.id.toString() : ''
      });
    } finally {
      setSpin(false);
    }
  }


  return (
    <Layout userLocation={userLocation} user={user} setUser={setUser} setTrigger={setTrigger} >
      <div className="profile-parent">
        <div className="user-picture">
          <div className="image-div">
            <form action="POST" onSubmit={handleSubmit}>
              <label htmlFor="file-upload-input">
                <AddAPhotoIcon className="image-icon" fontSize="large"></AddAPhotoIcon>
                <input type="file" id="file-upload-input" name="file-upload-input" accept="image/*" style={{ display: "none" }} onChange={handleFileChange}></input>
                <p className="image-name">{fileName && fileName}</p>
                <button className="image-btn" disabled={disable} style={disabledStyle}>{loading ? <TailSpin
                  height="20px"
                  width="46px"
                  color="red"
                  ariaLabel="tail-spin-loading"
                  radius="0"
                  strokeWidth="4"
                  visible={true} />
                  : "Submit"}</button>
              </label>
            </form>
          </div>
        </div>
        <div className="user-jobs">
          {retrieving ? <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '20vh' }}>
            <div className="loader"></div>
          </div> : !jobs.length ? <p className="p-no-jobs">No jobs posted yet.</p> : jobs.map((job) => (
            <div className="card" key={job.id}>
              <div className="user-info-profile">
                {
                  user && user.profile_picture ? <img src={`${process.env.REACT_APP_WS_PREFIX}/${user.profile_picture}`} alt="user-pic" className="user-pic" />
                    :
                    <img src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png" alt="user-pic" className="user-pic" />
                }
                <p className="p-username">{user && user.email}</p>
              </div>
              <div className="title-div"><p onClick={() => navigate(`/job/${job.id}`)} className="job-p">{job.title}</p>
                <button className="delete-btn" onClick={() => handleDelete(job.id.toString())}>{spin ? <TailSpin
                  height="20px"
                  width="46px"
                  color="red"
                  ariaLabel="tail-spin-loading"
                  radius="0"
                  strokeWidth="4"
                  visible={true} />
                  : "Delete"}</button>
              </div>
              <h4 className="pay">${job.pay}</h4>
              <div className="location-div">
                <p>{job.city}, {job.state}</p>
                <p className="timestamp">{moment(job.created_at).fromNow()}</p>
              </div>
              <hr style={{ width: '90%' }} />
            </div>
          ))}
        </div>
        <div className="right-aside">

        </div>
      </div>
    </Layout>

  )
}
