import ResourcePage from '../components/ResourcePage.jsx';
import { resourceDefinitions } from './resources.js';

export function EnrollmentPage() {
  return <ResourcePage config={resourceDefinitions.enrollments} />;
}

export default EnrollmentPage;
