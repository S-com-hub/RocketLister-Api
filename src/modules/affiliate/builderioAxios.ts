import axios from "axios";

const builderioAxios = () => {
  const baseURL = process.env.BUILDER_IO_BASE_URL;
  const key = process.env.BUILDER_IO_PRIVATE_API_KEY;
  return axios.create({
    baseURL: baseURL,
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${key}`,
    },
  });
};
export default builderioAxios;
