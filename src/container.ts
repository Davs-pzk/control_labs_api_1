import { InMemoryIncidentRepository } from './repositories/in-memory-incident.repository';
import { InMemoryLoanRepository } from './repositories/in-memory-loan.repository';
import { IncidentService } from './services/incident.service';
import { LoanService } from './services/loan.service';

const loanRepository = new InMemoryLoanRepository();
const incidentRepository = new InMemoryIncidentRepository();

export const loanService = new LoanService(loanRepository);
export const incidentService = new IncidentService(incidentRepository);