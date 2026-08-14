import Layout from "../../components/Layout/Layout"
import React from 'react';
import { useState, useEffect, useRef } from "react";
import { getMessagesByUsername, getJob, postMessage, getMyMessages, getAllMessages, getMessagesByMainUser } from "../../services/jobs"
import moment from "moment";
import "./Inbox.css"

export default function Inbox(props) {
  const [inbox, setInbox] = useState([])
  const [messages, setMessages] = useState([])
  const [jobDetails, setJobDetails] = useState({})
  const [trigger, setTrigger] = useState(false)
  const [render, setRerender] = useState(false)
  const [currentMsgId, setCurrentMsgId] = useState('')
  const [reply, setReply] = useState({
      userId: '',
      jobId: '',
      username: '',
      mainUsername:'',
      conversationId: '',
      message: ""
  })
  const divRef = useRef()

  useEffect(() => {
    
    if (props.userId) {
      const fetchUser = async () => {
        let myMessages = await getMyMessages(props.userId);

        // const messagesByUsername = await getMessagesByUsername(props.user);

        const allMsgs = await getAllMessages()

          const sentMessages = []
        for (let i = 0; i < allMsgs.length; i++) {
          for (let k = 0; k < myMessages.length; k++) {
            if(allMsgs[i].conversationId != myMessages[k].conversationId){
              sentMessages.push(allMsgs[i])
            }
            
          }
        }
        console.log(sentMessages)
        console.log(myMessages)
        console.log(allMsgs)
        
        // const messageconvId = messagesByUsername.filter((msg)=> msg.postUserId != props.userId)

        // const sentMessages = []
        // for (let i = 0; i < messageconvId.length; i++) {
        //   for (let k = 0; k < allMsgs.length; k++) {
        //    if(messageconvId[i].conversationId === allMsgs[k].conversationId){
        //     sentMessages.push(allMsgs[k])
        //    }
            
        //   }
        // }
        // if(sentMessages.length){
        //    sentMessages[0].mainUsername = sentMessages[0].username
        // }
       
        // myMessages = [...myMessages, ...sentMessages]
        myMessages = [...myMessages]
        if(render){
        const sliceMsg= myMessages.slice()

        const allMessages = sliceMsg.filter((msg)=> msg.conversationId === currentMsgId)

      setMessages([...allMessages])

        }
        else if(!render){
        const groupedByCategory = myMessages.reduce((accumulator, currentItem) => {
        const category = currentItem.conversationId;
        if (!accumulator[category]) {
          accumulator[category] = []; 
        }
        accumulator[category].push(currentItem); 
        return accumulator;
      }, {});

      const nestedArray = Object.values(groupedByCategory);
    
      setInbox(nestedArray)
    }

      };
      fetchUser();
}
  }, [props.userId, trigger])
  
  const handleClick = async (message) => {

    try {
      setRerender(false)
      setTrigger(!trigger)
      const myMessages = []
      message.forEach((msg)=>{
        myMessages.push(msg)
      })
      setMessages(myMessages)
      const job = await getJob(message[0].jobId)
      
      setJobDetails({
        title: job.title,
        description: job.description,
        pay: job.pay,
        city: job.city,
        state: job.state
      })
    } catch (error) {
      console.log(error.message)
    }
  }

  const handleChange = (event)=>{
    setReply({
      userId: props.userId,
      jobId: messages[0].jobId,
      postUserId: messages[0].postUserId,
      username: messages[0].mainUsername,
      mainUsername: props.user,
      conversationId: messages[0].conversationId,
      message: event.target.value
    })
  }

  const handleSubmit = async(e)=>{
    e.preventDefault()
    try {
      await postMessage(reply)
      
       setRerender(true)
      setTrigger(!trigger)
      setCurrentMsgId(reply.conversationId)
     setReply({message: ""})
    } catch (error) {
      console.log(error.message)
    }
  }
  
  return (
    <Layout location={props.userLocation} user={props.user} setUser={props.setUser} userId={props.userId} dateJoined={props.dateJoined}>
      <div className="inbox-parent-div">
      <div className="inbox-main-div">
        <div className="inbox-username-div">
        {
          inbox.map((message) => (
            <div className="message-list-div" onClick={()=>handleClick(message)}>
              <img src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png" alt="" className="inbox-user-pic" />
              <p className="inbox-username">Conversation started with {message[0].mainUsername}</p><p className="p-moment">{moment(message[0].message_created_at).format('LL')}</p>
              
            </div>
          ))
          }
        </div>
          <div className="inbox-message-div">
            <form action="POST" onSubmit={handleSubmit}>
             <div className="textarea-div">
              
              <textarea rows="3" cols="25" value={reply.message} onChange={(event)=>handleChange(event)}></textarea>
              <button className="inbox-btn">Submit</button>
              
            </div>
            </form>
            <div ref={divRef} className="messages-feed-div">
              {
                messages.map((msg)=>(
                  <p className="p-message">{msg.message}</p>
                 
                ))
              }
                
            
              
            </div>
        </div>
        <div className="inbox-job-div">
            <p>{jobDetails.title}</p>
            <p>{jobDetails.description}</p>
            <p>{jobDetails.pay}</p>
            <p>{jobDetails.city}</p>
            <p>{jobDetails.state}</p>
        </div>
        </div>
        </div>
    </Layout>
  )
}
