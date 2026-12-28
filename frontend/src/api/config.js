const API_URL = import.meta.env.VITE_API_URL || 'https://iprep-interview-preparation-backend-ten.vercel.app';
const IS_PRODUCTION = import.meta.env.PROD;

export { API_URL, IS_PRODUCTION };
export default API_URL;
