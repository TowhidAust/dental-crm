import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the dashboard inside the main layout by default', async () => {
    const harness = await RouterTestingHarness.create('/');
    const compiled = harness.fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-main-layout app-sidebar')).toBeTruthy();
    expect(compiled.querySelector('app-main-layout app-navbar')).toBeTruthy();
    expect(compiled.querySelector('app-main-layout main app-dashboard')).toBeTruthy();
  });
});
