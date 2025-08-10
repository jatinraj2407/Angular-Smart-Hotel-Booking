import axios from 'axios';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AxiosService {

  constructor() {
    // axios.defaults.baseURL="http://"
    axios.defaults.headers.post["Content-Type"]="application/json"
    axios.interceptors.request.use(
      config=>{
        const token=localStorage.getItem("authToken")
        if (token) {
          config.headers['Authorization']=`Bearer ${token}`
        }
        return config;
      },
      err=>Promise.reject(err)
    );
  }
  request(method: string,url:string,data:any):Promise <any>{
    return axios({
      method:method,
      url:url,
      data:data
    });
  }
}
