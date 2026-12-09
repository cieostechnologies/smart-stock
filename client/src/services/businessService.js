
import api from "./api";

export const startBusinessOnboarding = async () => {
  const response = await api.post("/businesses/start");
  return response.data;
};

export const getMyBusinesses = async () => {
  const response = await api.get("/businesses/mine");
  return response.data;
};

export const getBusiness = async (businessId) => {
  const response = await api.get(`/businesses/${businessId}`);
  return response.data;
};

export const saveBusinessInformation = async (businessId, data) => {
  const response = await api.patch(
    `/businesses/${businessId}/information`,
    data
  );

  return response.data;
};

export const getBusinessCategories = async (search = "") => {
  const response = await api.get("/business-categories", {
    params: search ? { search } : {},
  });

  return response.data;
};

export const createBusinessCategory = async (data) => {
  const response = await api.post("/business-categories", data);
  return response.data;
};


export const completeBusinessOnboarding = async (businessId, data) => {
  const response = await api.patch(
    `/businesses/${businessId}/complete`,
    data
  );

  return response.data;
};
