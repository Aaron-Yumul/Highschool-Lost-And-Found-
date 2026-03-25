import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportFound } from './report-found';

describe('ReportFound', () => {
  let component: ReportFound;
  let fixture: ComponentFixture<ReportFound>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportFound],
    }).compileComponents();

    fixture = TestBed.createComponent(ReportFound);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
