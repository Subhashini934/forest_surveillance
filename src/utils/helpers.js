export const formatTimestamp = (date = new Date()) => {
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
    });
};

export const formatDate = (date = new Date()) => {
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

export const getStatusColor = (status) => {
    const colors = {
        safe: 'bg-safe text-white',
        unauthorized: 'bg-accent text-primary',
        fire: 'bg-danger text-white',
        warning: 'bg-accent text-primary',
        alert: 'bg-danger text-white',
        monitor: 'bg-primary text-white',
        human: 'bg-accent text-primary',
    };
    return colors[status?.toLowerCase()] || 'bg-gray-400 text-white';
};

export const getStatusDotColor = (status) => {
    const colors = {
        safe: 'bg-safe',
        unauthorized: 'bg-accent',
        fire: 'bg-danger',
        warning: 'bg-accent',
        human: 'bg-accent',
    };
    return colors[status?.toLowerCase()] || 'bg-gray-400';
};

export const generateId = () => Math.random().toString(36).substring(2, 11);

export const randomInRange = (min, max) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

export const randomFloat = (min, max, decimals = 1) =>
    parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
