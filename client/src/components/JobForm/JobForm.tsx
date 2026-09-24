import './JobForm.css'
import { useState } from "react";
import { postJob } from '../../services/jobs';
import { errorLog } from '../../services/users'
import { TailSpin } from "react-loader-spinner";
import Modal from "react-modal";
Modal.setAppElement("#root");

export default function JobForm({ user, setRender }) {
  const [modal, setModal] = useState(false)
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [myStyle, setMyStyle] = useState({});
  const [jobPost, setJobPost] = useState({
    title: "",
    description: "",
    pay: "",
    user: {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      profile_picture: user.profile_picture || ''
    },
    date_joined: user.date_joined,
    city: "",
    state: "",
    zip_code: "",
  })

  const handleChange = (e) => {
    setJobPost({
      ...jobPost,
      [e.target.name]: e.target.value,
    });
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);
      const resp = await postJob(jobPost)
      if (resp) {
        setLoading(false);
        setJobPost("")
        setModal(!modal)
        setRender((prev) => !prev)
      }
    } catch (error) {
      setMyStyle({ color: "red" })
      setMessage("Internal error please try again later.")
      await errorLog({ error_message: `postJob: ${error.message}`, user: user.id })
    }
  };

  const closeModal = () => {
    setModal(!modal)
    setJobPost("")
    setMessage("")
  }

  return (
    <>
      <button onClick={() => setModal(!modal)} className='listjob-btn'>
        Post a Job
      </button>
      <div>
        <Modal isOpen={modal} className="post-job-modal">
          <div className='exit-post-job'>
            <button className='exit-job-modal' onClick={closeModal}>X</button>
          </div>
          <form action="POST" onSubmit={onSubmit}>
            <div className='formjob-div'>
              <p className='post-job-p'>Post a Job</p>
              <div className='message' style={myStyle}>{message}</div>
              <input
                type="text"
                placeholder='title'
                value={jobPost.title}
                name="title"
                className='form-text'
                required
                maxLength="150"
                onChange={handleChange} />
              <input
                type="text"
                placeholder='description'
                value={jobPost.description}
                name="description"
                className='form-text'
                required
                maxLength="300"
                onChange={handleChange} />
              <input
                type="text"
                placeholder='pay'
                value={jobPost.pay}
                name="pay"
                className='form-text'
                required
                pattern="^[0-9]+$"
                title="Numbers only."
                onChange={handleChange} />
              <select name="country" id="select-country">
                <option value="United Stated">United Stated</option>
              </select>

              <select name="state" id="select-state" onChange={handleChange} required>
                <option value="">Select State</option>
                <option value="AL">Alabama</option>
                <option value="AK">Alaska</option>
                <option value="AZ">Arizona</option>
                <option value="AR">Arkansas</option>
                <option value="CA">California</option>
                <option value="CO">Colorado</option>
                <option value="CT">Connecticut</option>
                <option value="DE">Delaware</option>
                <option value="DC">District Of Columbia</option>
                <option value="FL">Florida</option>
                <option value="GA">Georgia</option>
                <option value="HI">Hawaii</option>
                <option value="ID">Idaho</option>
                <option value="IL">Illinois</option>
                <option value="IN">Indiana</option>
                <option value="IA">Iowa</option>
                <option value="KS">Kansas</option>
                <option value="KY">Kentucky</option>
                <option value="LA">Louisiana</option>
                <option value="ME">Maine</option>
                <option value="MD">Maryland</option>
                <option value="MA">Massachusetts</option>
                <option value="MI">Michigan</option>
                <option value="MN">Minnesota</option>
                <option value="MS">Mississippi</option>
                <option value="MO">Missouri</option>
                <option value="MT">Montana</option>
                <option value="NE">Nebraska</option>
                <option value="NV">Nevada</option>
                <option value="NH">New Hampshire</option>
                <option value="NJ">New Jersey</option>
                <option value="NM">New Mexico</option>
                <option value="NY">New York</option>
                <option value="NC">North Carolina</option>
                <option value="ND">North Dakota</option>
                <option value="OH">Ohio</option>
                <option value="OK">Oklahoma</option>
                <option value="OR">Oregon</option>
                <option value="PA">Pennsylvania</option>
                <option value="RI">Rhode Island</option>
                <option value="SC">South Carolina</option>
                <option value="SD">South Dakota</option>
                <option value="TN">Tennessee</option>
                <option value="TX">Texas</option>
                <option value="UT">Utah</option>
                <option value="VT">Vermont</option>
                <option value="VA">Virginia</option>
                <option value="WA">Washington</option>
                <option value="WV">West Virginia</option>
                <option value="WI">Wisconsin</option>
                <option value="WY">Wyoming</option>
              </select>
              <input
                placeholder="city"
                type="text"
                value={jobPost.city}
                name="city"
                className='form-text'
                required
                maxLength="15"
                onChange={handleChange} />
              <input
                placeholder="zip-code"
                type="text"
                maxLength="5"
                minLength="5"
                value={jobPost.zip_code}
                name="zip_code"
                className='form-text'
                required
                pattern="^[0-9]+$"
                title="Numbers only."
                onChange={handleChange} />
              <button className="post-job-btn">{loading ? <TailSpin
                height="23px"
                width="100%"
                color="red"
                ariaLabel="tail-spin-loading"
                radius="0"
                visible={true} />
                : "Submit"}</button>
            </div>
          </form>
        </Modal>
      </div></>
  )
}
