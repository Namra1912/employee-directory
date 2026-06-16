DROP TABLE IF EXISTS employees;

CREATE TABLE employees (
  id           SERIAL PRIMARY KEY,
  name         VARCHAR(100)  NOT NULL,
  email        VARCHAR(150)  NOT NULL UNIQUE,
  department   VARCHAR(50)   NOT NULL
               CHECK (department IN ('Engineering','HR','Sales','Finance','Operations')),
  joining_date DATE          NOT NULL,
  status       VARCHAR(10)   NOT NULL DEFAULT 'Active'
               CHECK (status IN ('Active','Inactive')),
  created_at   TIMESTAMPTZ   DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMPTZ   DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_employees_email      ON employees(email);
CREATE INDEX idx_employees_department ON employees(department);
CREATE INDEX idx_employees_status     ON employees(status);
CREATE INDEX idx_employees_name       ON employees(name);

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = CURRENT_TIMESTAMP; RETURN NEW; END;
$$ language 'plpgsql';

CREATE TRIGGER update_employees_updated_at
  BEFORE UPDATE ON employees
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

INSERT INTO employees (name, email, department, joining_date, status) VALUES
('Aarav Shah',      'aarav.shah@company.com',      'Engineering', '2023-01-15', 'Active'),
('Priya Patel',     'priya.patel@company.com',     'HR',          '2022-08-20', 'Active'),
('Rohan Mehta',     'rohan.mehta@company.com',     'Sales',       '2023-03-10', 'Active'),
('Sneha Joshi',     'sneha.joshi@company.com',     'Finance',     '2021-11-05', 'Active'),
('Karan Desai',     'karan.desai@company.com',     'Operations',  '2022-06-18', 'Active'),
('Anjali Singh',    'anjali.singh@company.com',    'Engineering', '2023-07-22', 'Active'),
('Vikram Kumar',    'vikram.kumar@company.com',    'Sales',       '2020-04-30', 'Active'),
('Neha Gupta',      'neha.gupta@company.com',      'HR',          '2023-09-14', 'Active'),
('Arjun Sharma',    'arjun.sharma@company.com',    'Finance',     '2022-12-01', 'Active'),
('Divya Nair',      'divya.nair@company.com',      'Operations',  '2023-05-17', 'Active'),
('Rahul Verma',     'rahul.verma@company.com',     'Engineering', '2021-07-08', 'Active'),
('Pooja Iyer',      'pooja.iyer@company.com',      'HR',          '2022-02-25', 'Active'),
('Amit Tiwari',     'amit.tiwari@company.com',     'Sales',       '2023-10-03', 'Active'),
('Kavya Reddy',     'kavya.reddy@company.com',     'Finance',     '2021-03-19', 'Active'),
('Siddharth Bose',  'siddharth.bose@company.com',  'Operations',  '2022-09-11', 'Active');
