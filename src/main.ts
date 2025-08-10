import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { provideRouter } from '@angular/router';
import { routes } from './app/app.routes';
import { AxiosService } from './app/core/axios/axios.service';

bootstrapApplication(AppComponent, {
providers:[
  provideRouter(routes),
  AxiosService
]
})
  .catch((err) => console.error(err));
