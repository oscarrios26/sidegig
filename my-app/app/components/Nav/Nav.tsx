"use client";

import styles from "./Nav.module.css";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { signOut, verifyUser, errorLog } from "../../services/users"
import JobForm from "@/app/components/JobForm/JobForm";
import LogIn from "@/app/components/LogIn/LogIn";
import axios from "axios";

interface CurrentUser {
    id: number;
    email: string;
    profile_picture?: string;
}

interface Location {
    country: string;
    state: string;
    county: string;
    city: string;
    postcode: string;
}

export default function Nav() {
    const router = useRouter();
    const [user, setUser] = useState<CurrentUser | null>(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [userLocation, setUserLocation] = useState<Location | null>(null);


    useEffect(() => {
        const fetchLocation = async (lat: number, lng: number) => {
            try {
                const res = await axios.get(
                    `https://geocode.maps.co/reverse?lat=${lat}&lon=${lng}&api_key=${process.env.NEXT_PUBLIC_LOCATION_API_KEY}`
                );
                setUserLocation({
                    country: res.data.address.country,
                    state: res.data.address.state,
                    county: res.data.address.county,
                    city: res.data.address.city,
                    postcode: res.data.address.postcode,
                });
            } catch (error: unknown) {
                await errorLog({
                    error_message: `fetchLocation Nav.tsx: ${error instanceof Error ? error.message : "Unknown error"}`,
                    user: "",
                });
            }
        };

        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    fetchLocation(position.coords.latitude, position.coords.longitude);
                },
                () => {
                    fetchLocation(32.7266604, -97.0729598);
                }
            );
        }
    }, []);


    useEffect(() => {
        let isMounted = true;

        const loadUser = async () => {
            try {
                const current = await verifyUser();
                if (isMounted) setUser(current ?? null);
            } catch {
                if (isMounted) setUser(null);
            }
        };

        const handleCloseNav = () => {
            setIsMenuOpen(false);
        };

        loadUser();
        window.addEventListener("auth-change", loadUser);
        window.addEventListener("close-mobile-nav", handleCloseNav);

        return () => {
            isMounted = false;
            window.removeEventListener("auth-change", loadUser);
            window.removeEventListener("close-mobile-nav", handleCloseNav);
        };
    }, []);

    const handleSignOut = async () => {
        try {
            const resp = await signOut();
            if (resp) {
                setUser(null);
                setIsMenuOpen(false);
                window.dispatchEvent(new Event("auth-change"));
                router.push("/");
            }
        } catch (error: unknown) {
            await errorLog({
                error_message: `handleSignOut Nav.tsx: ${error instanceof Error ? error.message : "Unknown error"}`,
                user: user ? user.id.toString() : "",
            });
        }
    };

    const handleProfile = () => {
        if (!user?.id) return;
        setIsMenuOpen(false);
        router.push(`/profile/${user.id}`);
    };

    const handleHome = () => {
        setIsMenuOpen(false);
    };

    const authenticatedOptions = (
        <div
            className={`${styles["auth-div"]} ${isMenuOpen ? styles["mobile-open"] : ""
                }`}
        >
            <div className={styles.username}>
                {user && <p className={styles["user-p"]}>Welcome, {user.email}</p>}
            </div>

            <Link
                href={user ? `/${user.id}/saved-jobs` : "/"}
                onClick={() => setIsMenuOpen(false)}
            >
                <button className={styles["nav-btn"]}>
                    Saved <i className="fa fa-bookmark-o"></i>
                </button>
            </Link>

            <Link
                href={user ? `/${user.id}/inbox` : "/"}
                onClick={() => setIsMenuOpen(false)}
            >
                <button className={styles["nav-btn"]}>
                    Inbox <i className="fa fa-envelope"></i>
                </button>
            </Link>

            {user && <JobForm />}

            {user?.profile_picture ? (
                <img
                    src={`${process.env.NEXT_PUBLIC_WS_PREFIX}/${user.profile_picture}`}
                    alt="profile-pic"
                    className={styles["profile-pic-nav"]}
                    onClick={handleProfile}
                />
            ) : (
                <AccountCircleIcon
                    htmlColor="white"
                    onClick={handleProfile}
                    className={styles["profile-icon"]}
                    sx={{
                        width: { xs: 60, md: 30 },
                        height: { xs: 60, md: 30 },
                        margin: { xs: "10px 0", md: 0 },
                    }}
                />
            )}

            <button onClick={handleSignOut} className={styles["signout-btn"]}>
                Sign Out
            </button>
        </div>
    );

    return (
        <nav className={styles.nav}>
            <div className={styles["div-logo"]}>
                <Link href="/" className={styles.logo} onClick={handleHome}>
                    sidegig
                </Link>
                <div className={styles.location}>
                    {userLocation?.city && userLocation?.state && (
                        <p className={styles["location-p"]}>{`${userLocation.city}, ${userLocation.state}`}</p>
                    )}
                </div>
            </div>

            {user && (
                <button
                    className={`${styles["hamburger-menu"]} ${isMenuOpen ? styles.active : ""
                        }`}
                    onClick={() => setIsMenuOpen((prev) => !prev)}
                    aria-label="Toggle Navigation Menu"
                >
                    <span className={styles.bar}></span>
                    <span className={styles.bar}></span>
                    <span className={styles.bar}></span>
                </button>
            )}

            <div
                className={`${styles["div-login"]} ${isMenuOpen ? styles["mobile-expanded"] : ""
                    }`}
            >
                {user ? authenticatedOptions : <LogIn />}
            </div>
        </nav>
    );
}
