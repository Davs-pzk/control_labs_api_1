import { InMemoryIncidentRepository } from './repositories/in-memory-incident.repository';
import { InMemoryLoanRepository } from './repositories/in-memory-loan.repository';
import { InMemoryUserRepository } from './repositories/in-memory-user.repository';
import { IncidentService } from './services/incident.service';
import { LoanService } from './services/loan.service';
import { UserService } from './services/user.service';

const loanRepository = new InMemoryLoanRepository();
const incidentRepository = new InMemoryIncidentRepository();
const userRepository = new InMemoryUserRepository();

export const loanService = new LoanService(loanRepository);
export const incidentService = new IncidentService(incidentRepository);
export const userService = new UserService(userRepository);