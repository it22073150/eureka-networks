import { useEffect, useState } from 'react';

/**
 * Custom hook to control polling behavior
 * @param {boolean} enabled - Whether polling should be active
 * @returns {Object} - Polling state and controls
 */
export const usePolling = (enabled = true) => {
    const [isPolling, setIsPolling] = useState(enabled);

    useEffect(() => {
        // Stop polling when tab is not visible
        const handleVisibilityChange = () => {
            setIsPolling(!document.hidden && enabled);
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [enabled]);

    return {
        isPolling,
        startPolling: () => setIsPolling(true),
        stopPolling: () => setIsPolling(false),
        togglePolling: () => setIsPolling(prev => !prev)
    };
};