import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportLost } from './report-lost';

describe('ReportLost', () => {
  let component: ReportLost;
  let fixture: ComponentFixture<ReportLost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportLost],
    }).compileComponents();

    fixture = TestBed.createComponent(ReportLost);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
