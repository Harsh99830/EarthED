import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Module() {
  const navigate = useNavigate();

  const playerRef = useRef(null);
  const intervalRef = useRef(null);
  const lastTimeRef = useRef(0);
  const startedRef = useRef(false);
  const startedFromZeroRef = useRef(false);
  const skippedRef = useRef(false);

  const [nextEnabled, setNextEnabled] = useState(false);

  useEffect(() => {
    // load YouTube IFrame API if not present
    const setupPlayer = () => {
      if (window.YT && window.YT.Player) {
        createPlayer();
      } else {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(tag);
        window.onYouTubeIframeAPIReady = () => {
          createPlayer();
        };
      }
    };

    const createPlayer = () => {
      playerRef.current = new window.YT.Player('module-player', {
        height: '360',
        width: '640',
        videoId: 'bxf_sCOHgd0',
        playerVars: { rel: 0, modestbranding: 1 },
        events: {
          onReady: (e) => {
            // nothing to do on ready for now
          },
          onStateChange: (e) => {
            const state = e.data;
            // PLAYING
            if (state === window.YT.PlayerState.PLAYING) {
              const t = playerRef.current.getCurrentTime();
              // mark first start and whether it started from near-zero
              if (!startedRef.current) {
                startedRef.current = true;
                startedFromZeroRef.current = t < 1.5; // allow tiny drift
              }
              // start sampling
              if (!intervalRef.current) {
                lastTimeRef.current = Math.floor(playerRef.current.getCurrentTime());
                intervalRef.current = setInterval(() => {
                  try {
                    const cur = playerRef.current.getCurrentTime();
                    // if user jumped forward more than 5s between samples -> skip detected
                    if (cur - lastTimeRef.current > 5.5) {
                      skippedRef.current = true;
                    }
                    lastTimeRef.current = cur;
                  } catch (err) {
                    // ignore
                  }
                }, 1000);
              }
            }

            // ENDED
            if (state === window.YT.PlayerState.ENDED) {
              // enable next only if not skipped and video started from near-zero
              if (!skippedRef.current && startedFromZeroRef.current) {
                setNextEnabled(true);
              }
            }

            // PAUSED or BUFFERING - stop sampling but keep state
            if (state === window.YT.PlayerState.PAUSED || state === window.YT.PlayerState.BUFFERING || state === window.YT.PlayerState.CUED) {
              if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
              }
            }
          }
        }
      });
    };

    setupPlayer();

    return () => {
      // cleanup
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (playerRef.current && playerRef.current.destroy) {
        playerRef.current.destroy();
      }
      // remove global callback to avoid leaks
      if (window.onYouTubeIframeAPIReady) delete window.onYouTubeIframeAPIReady;
    };
  }, []);

  const handleNext = () => {
    if (!nextEnabled) return;
    // go to the module quiz
    navigate('/module/quiz');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">Power Saving Habits</h1>
        <p className="text-sm text-gray-600 mb-6">Watch this short video for practical tips on saving power in everyday life.</p>

        {/* Responsive YouTube player (YT API will replace this div) */}
        <div className="relative w-full" style={{ paddingTop: '56.25%' }}>
          <div id="module-player" className="absolute top-0 left-0 w-full h-full rounded-lg shadow bg-black" />
        </div>

        {/* Actions: Next (disabled until criteria met) */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleNext}
            disabled={!nextEnabled}
            aria-disabled={!nextEnabled}
            title={!nextEnabled ? 'Finish the module without skipping to enable Next' : 'Go to next'}
            className={`px-4 py-2 bg-blue-600 text-white rounded ${!nextEnabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700'}`}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default Module;