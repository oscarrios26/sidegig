import "./Profile.css"
import { getUserJob, deleteJob } from "../../services/jobs";
import { createPicture, errorLog } from "../../services/users";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { TailSpin } from "react-loader-spinner";
import Layout from "../../components/Layout/Layout"
import AddAPhotoIcon from '@mui/icons-material/AddAPhoto';
import moment from "moment";
import randomstring from "randomstring"
import AWS from 'aws-sdk'

export default function Profile({ userLocation, user, setUser, setTrigger }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [profilePic, setProfilePic] = useState('')
  const [fileName, setFileName] = useState('')
  const [loading, setLoading] = useState(false);
  const [spin, setSpin] = useState(false);
  const [disable, setDisable] = useState(true);
  const [disabledStyle, setDisabledStyle] = useState({ opacity: '.5' })
  const [render, setRender] = useState(false)

  const s3 = new AWS.S3({
    accessKeyId: process.env.REACT_APP_ACCESS_KEY_ID,
    secretAccessKey: process.env.REACT_APP_SECRET_ACCESS_KEY,
    region: process.env.REACT_APP_REGION
  });

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const resp = await getUserJob(Number(id));
        if (resp) {
          resp.sort((a, b) => {
            return new Date(b.created_at) - new Date(a.created_at);
          });
        }
        setJobs([...resp]);
      } catch (error) {
        await errorLog({ error_message: ` getUserJob: ${error.message}`, user: user.id })
      }
    }
    fetchJobs()
  }, [render])

  const handleFileChange = (e) => {
    let file = e.target.files[0]
    setProfilePic(file)
    setFileName(file.name)
    if (file) {
      setDisabledStyle({})
      setDisable(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      if (user.profile_picture && user.profile_picture.trim() !== "") {
        let deleteParams = {
          Bucket: "sidegig-images",
          Key: `${user.profile_picture}`
        };
        try {
          await s3.deleteObject(deleteParams).promise();
        } catch (s3DeleteError) {
          await errorLog({ error_message: ` s3 delete profile-pic: ${s3DeleteError.message}`, user: user.id })
        }
      }
      const string = randomstring.generate({
        length: 12,
        charset: 'alphabetic'
      });

      const newFileName = `${id}-${string}.jpeg`;

      const params = {
        Bucket: 'sidegig-images',
        Key: newFileName,
        Body: profilePic
      };

      const res = await s3.upload(params).promise()
      if (res) {
        const resp = await createPicture(user.id, {
          profile_picture: newFileName,
        })
        if (resp) {
          setFileName("")
          setDisable(true)
          setDisabledStyle({ opacity: '.5' })
          setLoading(false);
          setTrigger(prev => !prev)
        }
      }
    } catch (error) {
      await errorLog({ error_message: ` createPicture: ${error.message}`, user: user.id })
    }

  }

  const handleDelete = async (id) => {
    try {
      setSpin(true);
      const resp = await deleteJob(id)
      if (resp) {
        setSpin(false);
        setRender(!render)
      }
    } catch (error) {
      await errorLog({ error_message: ` deleteJob: ${error.message}`, user: user.id })
    }
  }


  if (+id !== user.id) {
    return navigate("/home")
  }


  return (
    <Layout location={userLocation} user={user} setUser={setUser} setTrigger={setTrigger} setRender={setRender}>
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
          {jobs.map((job) => (
            <div className="card" key={job.id}>
              <div>
                {
                  user.profile_picture ? <img src={`${process.env.REACT_APP_WS_PREFIX}/${user.profile_picture}`} alt="user-pic" className="user-pic" />
                    :
                    <img src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png" alt="user-pic" className="user-pic" />
                }
                <p className="p-username">{user && user.email}</p>
              </div>
              <div className="title-div"><p onClick={() => navigate(`/job/${job.id}`)} className="job-p">{job.title}</p>
                <button className="delete-btn" onClick={() => handleDelete(job.id)}>{spin ? <TailSpin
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
              <hr width="90%" />
            </div>
          ))}
        </div>
        <div className="right-aside">

        </div>
      </div>
    </Layout>

  )
}
