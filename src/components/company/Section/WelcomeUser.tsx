import { fullpageApi } from "@fullpage/react-fullpage";
import '../style.css';

export default function WelcomeUser({
    state,
    fullpageApi,
}: {
    state: unknown;
    fullpageApi: fullpageApi;
}) {
    return (
        <div className="section" id="section-welcome">
            <iframe className="overlay-video"
                src="https://www.youtube.com/embed/1DZoiyKcdGI?si=LPJoVyY2Vnchc03V&autoplay=1&mute=1&controls=0&start=20" data-keepplaying="true" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" title="YouTube video player" frameBorder="0" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen></iframe>

            <div className="layer">
                <div className="w-full flex flex-col items-center justify-center text-white px-6">
                    <div className="max-w-md text-center">
                        <h1 className="text-4xl font-extrabold mb-4">Welkom bij Flexavi</h1>
                        <p className="text-lg mb-8 text-blue-100">
                            We zijn blij dat je erbij bent. Laten we aan de slag gaan!
                        </p>

                        <button
                            className="px-6 py-3 bg-white text-blue-700 font-semibold rounded-full shadow-lg hover:bg-blue-100 transition"
                            onClick={() => {
                                fullpageApi.moveSectionDown();
                            }}
                            type="button"
                        >
                            Aan de slag
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
