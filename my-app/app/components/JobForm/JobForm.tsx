"use client";

import styles from "./JobForm.module.css";
import { useActionState, useEffect, useState } from "react";
import { postJob } from "@/app/services/jobs";
import { verifyUser, errorLog } from "@/app/services/users";
import { TailSpin } from "react-loader-spinner";
import Modal from "react-modal";

interface JobFormState {
    isError: boolean;
    message: string;
}

export interface JobFormValues {
    title: string;
    description: string;
    pay: string;
    city: string;
    state: string;
    zip_code: string;
}

const initialFormValues = {
    title: "",
    description: "",
    pay: "",
    city: "",
    state: "",
    zip_code: "",
};

export default function JobForm() {
    const [userId, setUserId] = useState<string>("");
    const [modal, setModal] = useState<boolean>(false);
    const [jobPost, setJobPost] = useState<JobFormValues>(initialFormValues);

    useEffect(() => {
        Modal.setAppElement("body");
        verifyUser().then((user) => {
            if (user?.id) setUserId(user.id.toString());
        });
    }, []);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setJobPost({
            ...jobPost,
            [event.target.name]: event.target.value,
        });
    };

    const postJobAction = async (_prevState: JobFormState, formData: FormData): Promise<JobFormState> => {
        try {
            const newJob = {
                ...jobPost,
                title: (formData.get("title") as string) ?? jobPost.title,
                description: (formData.get("description") as string) ?? jobPost.description,
                pay: (formData.get("pay") as string) ?? jobPost.pay,
                country: (formData.get("country") as string) ?? "United States",
                state: (formData.get("state") as string) ?? jobPost.state,
                city: (formData.get("city") as string) ?? jobPost.city,
                zip_code: (formData.get("zip_code") as string) ?? jobPost.zip_code,
            };

            const resp = await postJob(newJob);
            if (resp) {
                setJobPost(initialFormValues);
                setModal((prev) => !prev);
                window.dispatchEvent(new Event("job-created"));
                return { isError: false, message: "" };
            }

            return {
                isError: true,
                message: "Internal error please try again later.",
            };
        } catch (error: unknown) {
            await errorLog({
                error_message: `onSubmit JobForm.tsx: ${error instanceof Error ? error.message : "Unknown error"
                    }`,
                user: userId,
            });
            return {
                isError: true,
                message: "Internal error please try again later.",
            };
        }
    };

    const [formState, formAction, isPending] = useActionState(postJobAction, { isError: false, message: "" });

    const closeModal = () => {
        setModal(!modal);
        setJobPost(initialFormValues);
    };

    const handleClick = () => {
        window.dispatchEvent(new Event("close-mobile-nav"));
        setModal(!modal);
    };

    return (
        <>
            <button onClick={handleClick} className={styles["listjob-btn"]}>
                Post a Job
            </button>
            <div>
                <Modal isOpen={modal} className={styles["post-job-modal"]} onRequestClose={closeModal} style={{
                    overlay: {
                        backgroundColor: "rgba(0, 0, 0, 0.5)",
                        zIndex: 2000,
                    },
                }}>
                    <div className={styles["exit-post-job"]}>
                        <button className={styles["exit-job-modal"]} onClick={closeModal}>
                            X
                        </button>
                    </div>
                    <form action={formAction}>
                        <div className={styles["formjob-div"]}>
                            <p className={styles["post-job-p"]}>Post a Job</p>
                            <div
                                className={styles.message}
                                style={{ color: formState.isError ? "red" : undefined }}
                            >
                                {formState.message}
                            </div>
                            <input
                                type="text"
                                placeholder="title"
                                value={jobPost.title}
                                name="title"
                                className={styles["form-text"]}
                                required
                                maxLength={150}
                                onChange={handleChange}
                            />
                            <input
                                type="text"
                                placeholder="description"
                                value={jobPost.description}
                                name="description"
                                className={styles["form-text"]}
                                required
                                maxLength={300}
                                onChange={handleChange}
                            />
                            <input
                                type="text"
                                placeholder="pay"
                                value={jobPost.pay}
                                name="pay"
                                className={styles["form-text"]}
                                required
                                pattern="^[0-9]+$"
                                title="Numbers only."
                                onChange={handleChange}
                            />
                            <select name="country" id="select-country" className={styles["form-text"]} defaultValue="United States">
                                <option value="United States">United States</option>
                            </select>

                            <select
                                name="state"
                                id="select-state"
                                className={styles["form-text"]}
                                value={jobPost.state}
                                onChange={handleChange}
                                required
                            >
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
                                className={styles["form-text"]}
                                required
                                maxLength={15}
                                onChange={handleChange}
                            />
                            <input
                                placeholder="zip-code"
                                type="text"
                                maxLength={5}
                                minLength={5}
                                value={jobPost.zip_code}
                                name="zip_code"
                                className={styles["form-text"]}
                                required
                                pattern="^[0-9]+$"
                                title="Numbers only."
                                onChange={handleChange}
                            />
                            <button
                                type="submit"
                                className={styles["post-job-btn"]}
                                disabled={isPending}>
                                {isPending ? (
                                    <TailSpin
                                        height="23px"
                                        width="100%"
                                        color="red"
                                        ariaLabel="tail-spin-loading"
                                        radius="0"
                                        visible={true}
                                    />
                                ) : (
                                    "Submit"
                                )}
                            </button>
                        </div>
                    </form>

                </Modal>
            </div>
        </>
    );
}
