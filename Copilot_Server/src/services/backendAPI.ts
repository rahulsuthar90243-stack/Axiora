
const BACKEND_URL = process.env.BMP_BACKEND_URL

export async function callBackendApi(endpoint: string, token: string) {
    
    if(!BACKEND_URL){
        throw new Error("BMP backend-url not configured");
    }

    const response = await fetch(`${BACKEND_URL}${endpoint}`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    })

    if (!response.ok) {
    throw new Error(
      `Backend API failed with status: ${response.status}`
    );
  }

  return response.json();

}