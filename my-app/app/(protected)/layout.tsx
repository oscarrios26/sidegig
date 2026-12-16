"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { verifyUser } from "@/app/services/users";

export default function ProtectedLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const checkAuth = async () => {
            try {
                const user = await verifyUser();
                if (!isMounted) return;
                if (!user) {
                    setAuthorized(false);
                    router.replace("/");
                } else {
                    setAuthorized(true);
                }
            } catch {
                if (isMounted) {
                    setAuthorized(false);
                    router.replace("/");
                }
            }
        };

        checkAuth();

        window.addEventListener("auth-change", checkAuth);
        return () => {
            isMounted = false;
            window.removeEventListener("auth-change", checkAuth);
        };
    }, [router]);

    return (
        <div style={{ display: authorized ? "block" : "none" }}>
            {children}
        </div>
    );
}
