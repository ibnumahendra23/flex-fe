// import { usePageTitle } from "@/hooks/usePageTitle";

// const NotFound = () => {
//   usePageTitle();

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-100">
//       <div className="text-center">
//         <h1 className="text-4xl font-bold mb-4">404</h1>
//         <p className="text-xl text-gray-600 mb-4">Oops! Page not found</p>
//         <a href="/" className="text-blue-500 hover:text-blue-700 underline">
//           Return to Home
//         </a>
//       </div>
//     </div>
//   );
// };

// export default NotFound;




import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { ShieldAlert, ArrowLeft, Home, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * 403 Forbidden Page for Flexavi
 * ---------------------------------------------
 * - Tech: React + TypeScript + Tailwind + shadcn/ui + framer-motion
 * - Purpose: Display friendly forbidden page with actions
 * - Image: External URL per user request
 *
 * Usage:
 *   1) Add this component to your routes, e.g.
 *      { path: "/403", element: <ForbiddenPage /> }
 *   2) Optional props let you customize homePath and supportEmail.
 */

const IMAGE_URL = "https://http.cat/403"; // external image URL

interface ForbiddenPageProps {
  homePath?: string;
  supportEmail?: string; // e.g. "support@flexavi.nl"
}

const containerVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function ForbiddenPage({ homePath = "/", supportEmail }: ForbiddenPageProps) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/40 flex items-center justify-center p-6">
      <motion.div
        initial="hidden"
        animate="show"
        variants={containerVariants}
        className="w-full max-w-3xl"
      >
        <div className="relative overflow-hidden rounded-2xl border bg-card shadow-sm">
          {/* Top ribbon */}
          <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -left-20 -bottom-20 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />

          <div className="grid md:grid-cols-2 gap-6 p-8 md:p-10">
            {/* Illustration */}
            <div className="order-2 md:order-1 flex items-center justify-center">
              <img
                src={IMAGE_URL}
                alt="403 Toegang geweigerd"
                loading="lazy"
                className="h-56 w-auto rounded-xl object-contain ring-1 ring-border"
              />
            </div>

            {/* Copy + actions */}
            <div className="order-1 md:order-2 flex flex-col justify-center space-y-6">
              <div className="inline-flex items-center gap-2 text-primary">
                <ShieldAlert className="h-5 w-5" />
                <span className="font-medium tracking-wide">Toegang geweigerd</span>
              </div>

              <div>
                <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">403 — Forbidden</h1>
                <p className="mt-2 text-muted-foreground">
                  Je hebt geen toestemming om deze pagina te openen. Denk je dat dit een fout is, neem dan contact op met de administrator of ons supportteam.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button variant="outline" onClick={() => navigate(-1)} className="gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Terug
                </Button>

                <Button asChild className="gap-2">
                  <Link to={homePath}>
                    <Home className="h-4 w-4" />
                    Naar dashboard
                  </Link>
                </Button>

                {supportEmail && (
                  <Button variant="outline" asChild className="gap-2">
                    <a href={`mailto:${supportEmail}?subject=[403]%20Toegang%20geweigerd`}>
                      <Mail className="h-4 w-4" />
                      Contact support
                    </a>
                  </Button>
                )}
              </div>

              {/* Small tips */}
              <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-1">
                <li>Zorg dat je account de juiste rol/permissies heeft.</li>
                <li>Log opnieuw in of gebruik een account met de juiste rechten.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer hint */}
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Code: <span className="font-mono">403</span> • Flexavi
        </p>
      </motion.div>
    </div>
  );
}
