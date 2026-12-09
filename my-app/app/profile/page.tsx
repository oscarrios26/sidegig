"use client";

import styles from "./Profile.module.css";
import { getUserJob, deleteJob } from "@/app/services/jobs";
import { createPicture, verifyUser, errorLog } from "@/app/services/users";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { TailSpin } from "react-loader-spinner";
import AddAPhotoIcon from "@mui/icons-material/AddAPhoto";
import moment from "moment";
import randomstring from "randomstring";
import AWS from "aws-sdk";

interface Job {
    id: number;
    title: string;
    description: string;
    pay: string;
    city: string;
    state: string;
    created_at: string;
}

interface CurrentUser {
    id: number;
    email: string;
    profile_picture?: string;
}

export default function Profile() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const [user, setUser] = useState<CurrentUser | null>(null);

    const [jobs, setJobs] = useState<Job[]>([]);
    const [profilePic, setProfilePic] = useState<File | null>(null);
    const [fileName, setFileName] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);
    const [spin, setSpin] = useState<boolean>(false);
    const [disable, setDisable] = useState<boolean>(true);
    const [disabledStyle, setDisabledStyle] = useState<React.CSSProperties>({
        opacity: "0.5",
    });
    const [render, setRender] = useState<boolean>(false);
    const [retrieving, setRetrieving] = useState<boolean>(true);

    const s3 = new AWS.S3({
        accessKeyId: process.env.NEXT_PUBLIC_ACCESS_KEY_ID || "",
        secretAccessKey: process.env.NEXT_PUBLIC_SECRET_ACCESS_KEY || "",
        region: process.env.NEXT_PUBLIC_REGION || "",
    });

    useEffect(() => {
        const loadUser = () => {
            verifyUser()
                .then((u) => setUser(u ?? null))
                .catch(() => setUser(null));
        };

        loadUser();
        window.addEventListener("auth-change", loadUser);
        return () => {
            window.removeEventListener("auth-change", loadUser);
        };
    }, []);

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                if (!id) return;
                const resp = await getUserJob(id);
                if (resp) {
                    resp.sort((a: Job, b: Job) => {
                        return (
                            new Date(b.created_at).getTime() -
                            new Date(a.created_at).getTime()
                        );
                    });
                    setJobs([...resp]);
                }
            } catch (error: unknown) {
                await errorLog({
                    error_message: `getUserJob profile.tsx: ${error instanceof Error ? error.message : "Unknown error"
                        }`,
                    user: user ? user.id.toString() : "",
                });
            } finally {
                setRetrieving(false);
            }
        };
        fetchJobs();
    }, [id, render]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files && e.target.files[0];
        if (file) {
            setProfilePic(file);
            setFileName(file.name);
            setDisabledStyle({});
            setDisable(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            if (!user) return;
            setLoading(true);
            if (user.profile_picture && user.profile_picture.trim() !== "") {
                const deleteParams = {
                    Bucket: "sidegig-images",
                    Key: `${user.profile_picture}`,
                };
                try {
                    await s3.deleteObject(deleteParams).promise();
                } catch (s3DeleteError: unknown) {
                    await errorLog({
                        error_message: `s3.deleteObject profile.tsx: ${s3DeleteError instanceof Error
                                ? s3DeleteError.message
                                : "Unknown error"
                            }`,
                        user: user ? user.id.toString() : "",
                    });
                }
            }
            const string = randomstring.generate({
                length: 12,
                charset: "alphabetic",
            });

            const newFileName = `${id}-${string}.jpeg`;

            if (!profilePic) {
                return;
            }

            const params = {
                Bucket: "sidegig-images",
                Key: newFileName,
                Body: profilePic,
            };

            const res = await s3.upload(params).promise();
            if (res) {
                const resp = await createPicture(user.id.toString(), {
                    profile_picture: newFileName,
                });
                if (resp) {
                    setFileName("");
                    setDisable(true);
                    setDisabledStyle({ opacity: ".5" });
                    window.dispatchEvent(new Event("auth-change"));
                }
            }
        } catch (error: unknown) {
            await errorLog({
                error_message: `handleSubmit profile.tsx: ${error instanceof Error ? error.message : "Unknown error"
                    }`,
                user: user ? user.id.toString() : "",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (jobId: string) => {
        try {
            setSpin(true);
            const resp = await deleteJob(jobId);
            if (resp) {
                setRender(!render);
            }
        } catch (error: unknown) {
            await errorLog({
                error_message: `deleteJob profile.tsx: ${error instanceof Error ? error.message : "Unknown error"
                    }`,
                user: user ? user.id.toString() : "",
            });
        } finally {
            setSpin(false);
        }
    };

    return (
        <div className={styles["profile-parent"]}>
            <div className={styles["user-picture"]}>
                <div className={styles["image-div"]}>
                    <form action="POST" onSubmit={handleSubmit}>
                        <label htmlFor="file-upload-input">
                            <AddAPhotoIcon
                                className={styles["image-icon"]}
                                fontSize="large"
                            />
                            <input
                                type="file"
                                id="file-upload-input"
                                name="file-upload-input"
                                accept="image/*"
                                style={{ display: "none" }}
                                onChange={handleFileChange}
                            />
                            <p className={styles["image-name"]}>{fileName && fileName}</p>
                            <button
                                className={styles["image-btn"]}
                                disabled={disable}
                                style={disabledStyle}
                            >
                                {loading ? (
                                    <TailSpin
                                        height="20px"
                                        width="46px"
                                        color="red"
                                        ariaLabel="tail-spin-loading"
                                        radius="0"
                                        strokeWidth="4"
                                        visible={true}
                                    />
                                ) : (
                                    "Submit"
                                )}
                            </button>
                        </label>
                    </form>
                </div>
            </div>
            <div className={styles["user-jobs"]}>
                {retrieving ? (
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            height: "20vh",
                        }}
                    >
                        <div className={styles.loader}></div>
                    </div>
                ) : !jobs.length ? (
                    <p className={styles["p-no-jobs"]}>No jobs posted yet.</p>
                ) : (
                    jobs.map((job) => (
                        <div className={styles.card} key={job.id}>
                            <div className={styles["user-info-profile"]}>
                                {user && user.profile_picture ? (
                                    <img
                                        src={`${process.env.NEXT_PUBLIC_WS_PREFIX}/${user.profile_picture}`}
                                        alt="user-pic"
                                        className={styles["user-pic"]}
                                    />
                                ) : (
                                    <img
                                        src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png"
                                        alt="user-pic"
                                        className={styles["profile-pic"]}
                                    />
                                )}
                                <p className={styles["p-username"]}>{user && user.email}</p>
                            </div>
                            <div className={styles["title-div"]}>
                                <p
                                    onClick={() => router.push(`/job/${job.id}`)}
                                    className={styles["job-p"]}
                                >
                                    {job.title}
                                </p>
                                <button
                                    className={styles["delete-btn"]}
                                    onClick={() => handleDelete(job.id.toString())}
                                >
                                    {spin ? (
                                        <TailSpin
                                            height="20px"
                                            width="46px"
                                            color="red"
                                            ariaLabel="tail-spin-loading"
                                            radius="0"
                                            strokeWidth="4"
                                            visible={true}
                                        />
                                    ) : (
                                        "Delete"
                                    )}
                                </button>
                            </div>
                            <h4 className={styles.pay}>${job.pay}</h4>
                            <div className={styles["location-div"]}>
                                <p>
                                    {job.city}, {job.state}
                                </p>
                                <p className={styles.timestamp}>
                                    {moment(job.created_at).fromNow()}
                                </p>
                            </div>
                            <hr style={{ width: "90%" }} />
                        </div>
                    ))
                )}
            </div>
            <div className={styles["right-aside"]}></div>
        </div>
    );
}
