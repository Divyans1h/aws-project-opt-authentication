# AWS OTP Authentication Project – Deployment Guide

This project demonstrates the deployment of an OTP Authentication application on AWS using EC2, VPC, RDS, Application Load Balancer, Amazon SES, IAM, and Nginx.

project Architecture:
![PROJECT-ARCHITECURE](images/project-architecture.png)
![dfsdfs](images/FRONEDN+BACKEND.png)
![COMPONETN AND WORKFLOW](images/componet+Workflow.png)
## Table of Contents

1. [Create VPC](#1-create-vpc)
2. [Create EC2 Instances](#2-create-ec2-instances)
3. [Create Bastion Host](#3-create-bastion-host)
4. [Create RDS Database](#4-create-rds-database)
5. [Connect to Backend Using Bastion Host](#5-connect-to-backend-using-bastion-host)
6. [Configure Backend Server](#6-configure-backend-server)
7. [Configure Backend Systemd Service](#7-configure-backend-systemd-service)
8. [Configure Frontend Server](#8-configure-frontend-server)
9. [Configure Nginx Reverse Proxy](#9-configure-nginx-reverse-proxy)
10. [Create Target Group and Load Balancer](#10-create-target-group-and-load-balancer)
11. [Configure Environment Variables](#11-configure-environment-variables)
12. [Configure Amazon SES](#12-configure-amazon-ses)
13. [Attach IAM Role to Backend EC2](#13-attach-iam-role-to-backend-ec2)
14. [Final Deployment Checklist](#14-final-deployment-checklist)

---

## 1. Create VPC
[VPC ARCHITECTURE](images/vpc-architecture.png)


Create a VPC with the following configuration:
[VPC-CONGIGURATION](images/Screenshot 2026-12-03 at 11.21.50 AM.png)
| Configuration | Value |
|---|---|
| VPC Name | `project-(opt-authentication)` |
| Availability Zones | 2 |
| Public Subnets | 2 |
| Private Subnets | 2 |
| NAT Gateway | Enabled |

### Network Components

Create the following resources:

- 1 VPC
- 2 Public Subnets
- 2 Private Subnets
- 1 Internet Gateway
- 1 NAT Gateway
- Public Route Table
- Private Route Table

### Routing Configuration

**Public Route Table:**
- Local VPC traffic → Local
- Internet traffic (`0.0.0.0/0`) → Internet Gateway

**Private Route Table:**
- Local VPC traffic → Local
- Internet traffic (`0.0.0.0/0`) → NAT Gateway

---

## 2. Create EC2 Instances

Create two EC2 instances using the same configuration.

### Frontend Server
[EC2-FRONTEND](images/ec2-fronted.png)
[EC2-CONGIGURATION](images/ec2-config.png)
| Configuration | Value |
|---|---|
| Instance Name | `frontend` |
| AMI | Amazon Linux |
| Instance Type | `t2.medium` |
| VPC | `project-(opt-authentication)` |
| Subnet | Private Subnet |
| Auto-assign Public IP | Disable |
| Security Group | `launch-wizard-1` |

### Backend Server
[EC2-CONGIGURATION](images/ec2-config.png)
| Configuration | Value |
|---|---|
| Instance Name | `backend` |
| AMI | Amazon Linux |
| Instance Type | `t2.medium` |
| VPC | `project-(opt-authentication)` |
| Subnet | Private Subnet |
| Auto-assign Public IP | Disable |
| Security Group | `launch-wizard-1` |

### Create and Download Key Pair

1. Create a new EC2 key pair.
2. Select the `.pem` file format.
3. Download the key pair to your PC or laptop.
4. Keep the private key secure.

This key will be used to connect to the private EC2 instances through the Bastion Host.

---

## 3. Create Bastion Host

Create another EC2 instance to access the private frontend and backend servers.

### Bastion Host Configuration

| Configuration | Value |
|---|---|
| Instance Name | `bastion-host` |
| AMI | Amazon Linux |
| Instance Type | `t3.micro` |
| VPC | `project-(opt-authentication)` |
| Subnet | Public Subnet |
| Auto-assign Public IP | Enable |
| Security Group | `launch-wizard-1` |

**Important:** The Bastion Host must be placed in a public subnet with a public IP address. This allows you to connect to it from your local computer.

### Security Group Configuration

Configure the inbound security group rule:

| Type | Protocol | Port | Source |
|---|---|---|---|
| SSH | TCP | 22 | My IP |

### Login to Bastion Host

1. Open AWS Console.
2. Navigate to EC2.
3. Select the Bastion Host instance.
4. Click **Connect**.
5. Select **EC2 Instance Connect**.
6. Click **Connect**.

You should now be logged in to the Bastion Host.

---

## 4. Create RDS Database
[CREATE RDS](images/create-rds.png)
Navigate to AWS Console → Amazon RDS → Create Database.
[RDS-CONGIGURATION](images/rds-config.png)
Configure the database:

| Configuration | Value |
|---|---|
| DB Instance Identifier | `database-1` |
| VPC | `project-(opt-authentication)` |
| Security Group | `launch-wizard-1` |
| Public Access | No |
| Database Port | 3306 |

Configure your database engine, username, and password according to your application requirements.

### RDS Security Configuration

- Disable public access.
- Allow MySQL port `3306` from the backend EC2 security group only.
- Use the RDS endpoint in your backend application.
- Keep database credentials secure.

**Note:** The backend EC2 instance and RDS database must be able to communicate through their security groups and network configuration.

---

## 5. Connect to Backend Using Bastion Host

First, log in to the Bastion Host using EC2 Instance Connect.

### Step 1: Create the SSH Key File

Inside the Bastion Host, run:

```bash
vi key.pem
```

Paste the contents of the downloaded private key file into `key.pem`.

Save and exit.

### Step 2: Set Key Permissions

```bash
chmod 400 key.pem
```

### Step 3: Connect to Backend

Run the following command:

```bash
ssh -i key.pem ec2-user@<PRIVATE-IP-OF-BACKEND>
```

Replace `<PRIVATE-IP-OF-BACKEND>` with the private IP address of your backend EC2 instance.

---

## 6. Configure Backend Server

After successfully connecting to the backend EC2 instance, install the required packages.

### Step 1: Switch to Root User

```bash
sudo su -
```

### Step 2: Install Git

```bash
yum install git -y
```

### Step 3: Install MariaDB Package

```bash
yum install mariadb105-server -y
```

### Step 4: Clone the GitHub Repository

```bash
git clone https://github.com/Divyans1h/aws-project-opt-authentication.git
```

Navigate to the backend directory:

```bash
cd aws-project-opt-authentication/backend/
```

### Step 5: Install Python and Pip

```bash
yum install python3-pip -y
```

### Step 6: Test RDS Connectivity

Import the database schema using:

```bash
mysql -h <RDS-ENDPOINT> -u admin -p < test.sql
```

Enter your RDS password when prompted.

Connect to the RDS database:

```bash
mysql -h <RDS-ENDPOINT> -P 3306 -u admin -p
```

Enter your RDS password.

Check available databases:

```sql
SHOW DATABASES;
```

Exit MySQL:

```sql
exit;
```

Replace `<RDS-ENDPOINT>` with your actual RDS endpoint.

### Step 7: Create Python Virtual Environment

```bash
python3 -m venv venv
```

Activate the virtual environment:

```bash
source venv/bin/activate
```

### Step 8: Install Python Dependencies

```bash
pip3 install -r requirements.txt
```

---

## 7. Configure Backend Systemd Service

Create a systemd service file:

```bash
sudo vi /etc/systemd/system/microapp.service
```

Paste the following configuration:

```ini
[Unit]
Description=Microapp Flask Application
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=PASTE_YOUR_PWD_PATH_HERE
ExecStart=PASTE_YOUR_PWD_PATH_HERE/venv/bin/python app.py
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Replace `PASTE_YOUR_PWD_PATH_HERE` with the actual backend directory path.

For example:

```ini
WorkingDirectory=/home/ec2-user/aws-project-opt-authentication/backend
ExecStart=/home/ec2-user/aws-project-opt-authentication/backend/venv/bin/python app.py
```

### Start Backend Application

Reload systemd:

```bash
sudo systemctl daemon-reload
```

Restart the application:

```bash
sudo systemctl restart microapp
```

Check application status:

```bash
sudo systemctl status microapp
```

---

## 8. Configure Frontend Server

Exit from the backend server.

Using the Bastion Host, connect to the frontend EC2 instance.

### Step 1: Install Git

```bash
yum install git -y
```

### Step 2: Clone GitHub Repository

```bash
git clone https://github.com/Divyans1h/aws-project-opt-authentication.git
```

### Step 3: Install Nginx

```bash
yum install nginx -y
```

Start Nginx:

```bash
systemctl start nginx
```

Enable Nginx at system startup:

```bash
systemctl enable nginx
```

Check Nginx status:

```bash
systemctl status nginx
```

### Step 4: Configure Frontend API Base URL

Navigate to the frontend directory:

```bash
cd aws-project-opt-authentication/frontend
```

Open the `index.html` file:

```bash
vi index.html
```

Change the API Base URL to:

```javascript
API_BASE = "/api";
```

This allows the frontend to send API requests through the Nginx reverse proxy.

---

## 9. Configure Nginx Reverse Proxy
[REVERSE-PROXY](<images/reverse-proxy.png)
Create a reverse proxy configuration file:

```bash
sudo vi /etc/nginx/conf.d/reverse-proxy.conf
```

Paste the following configuration:

### Nginx Reverse Proxy Configuration

```nginx
server {
    listen 80;
    server_name _;

    # API Reverse Proxy
    location ^~ /api/ {
        proxy_pass http://<BACKEND-PRIVATE-IP>:5000/;
        proxy_http_version 1.1;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Replace `<BACKEND-PRIVATE-IP>` with the private IP address of your backend EC2 instance.

### Copy Frontend Files to Nginx Directory

Navigate to the frontend directory:

```bash
cd aws-project-opt-authentication/frontend
```

Copy the frontend files to the Nginx default document root:

```bash
sudo cp -r * /usr/share/nginx/html/
```

Test Nginx configuration:

```bash
sudo nginx -t
```

Restart Nginx:

```bash
sudo systemctl restart nginx
```

---

## 10. Create Target Group and Load Balancer

### Step 1: Create Target Group

Navigate to:

**AWS Console → EC2 → Target Groups → Create Target Group**

Configure the target group:

| Configuration | Value |
|---|---|
| Target Group Name | `MY-TG` |
| Target Type | Instances |
| Protocol | HTTP |
| Port | 80 |
| VPC | `project-(opt-authentication)` |
| Registered Target | Frontend EC2 |

Register the frontend EC2 instance as the target.

### Step 2: Create Application Load Balancer

Navigate to:

**AWS Console → EC2 → Load Balancers → Create Load Balancer**

Select Application Load Balancer.

Configure the load balancer:

| Configuration | Value |
|---|---|
| Load Balancer Name | `my-LB` |
| Scheme | Internet-facing |
| VPC | `project-(opt-authentication)` |
| Availability Zones | Select both AZs |
| Subnets | Select both Public Subnets |
| Target Group | `MY-TG` |

Create the load balancer and wait until its status becomes **Active**.

### Access the Application

Copy the DNS name of the Application Load Balancer.

Open it in your browser:

```text
http://<LOAD-BALANCER-DNS-NAME>
```

---

## 11. Configure Environment Variables

Inside the backend directory, create a `.env` file:

```bash
vi .env
```

Copy the contents of `.env.example` into `.env`.

Update the file with the actual credentials of your RDS database.

Example:

```env
DB_HOST=your-rds-endpoint
DB_USER=admin
DB_PASSWORD=your-database-password
DB_NAME=your-database-name
```

**Important:**
- Use the exact variable names from `.env.example`.
- Enter the actual RDS endpoint and credentials.
- Never upload your `.env` file to GitHub.
- Ensure `.env` is included in `.gitignore`.

Restart the backend service after updating the environment variables:

```bash
sudo systemctl restart microapp
```

---

## 12. Configure Amazon SES
[]
Amazon Simple Email Service (SES) is used to send OTP verification emails.

### Step 1: Open Amazon SES

1. Log in to AWS Management Console.
2. Search for **Amazon Simple Email Service (SES)**.
3. Select the same AWS region as your backend EC2 instance, for example `us-east-1`.
4. Open **Verified identities**.
5. Click **Create identity**.
6. Select **Email address**.
7. Enter your email address.
8. Click Create identity.
9. Open your email inbox.
10. Click the verification link.

Your email identity should now be verified.

---

## 13. Attach IAM Role to Backend EC2
[IAM-CONFIG](images/Screenshot 2026-12-03 at 3.40.43 PM.png)
The backend EC2 instance needs permission to send emails through Amazon SES.

### Step 1: Create IAM Policy
[JOSN-POLICY](<images/policy-SES.png)
1. Open AWS Management Console.
2. Search for IAM.
3. Navigate to Policies.
4. Click Create Policy.
5. Select JSON.
6. Paste the following policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ses:SendEmail"
      ],
      "Resource": "*"
    }
  ]
}
```

7. Click Next.
8. Enter the policy name:

```text
SES-Email-Sending-Policy
```

9. Create the policy.

### Step 2: Create IAM Role
[SES-ROLE](images/SES-role.png)
1. Navigate to IAM → Roles.
2. Click Create Role.
3. Select AWS Service.
4. Choose EC2 as the trusted entity.
5. Attach the `SES-Email-Sending-Policy`.
6. Enter the role name:

```text
EC2-SES-Role
```

7. Create the role.

### Step 3: Attach IAM Role to Backend EC2

1. Open EC2 Dashboard.
2. Select the backend EC2 instance.
3. Click Actions.
4. Select Security.
5. Click Modify IAM Role.
6. Select `EC2-SES-Role`.
7. Save the changes.

Your backend EC2 instance can now access Amazon SES using its IAM role without storing AWS access keys on the server.

**Note:** If your SES account is in the sandbox, you can generally send emails only to verified recipient addresses. Request production access when your application is ready.

---
![THIS IS HOW FINAL LOOK OF WEBSITE](images/FINALLOOK.png) 


AFTER CREATING THE ACCOUNT 
![IMAGE OF THE OTP VERIFICATION](images/otp.png)

## 14. Final Deployment Checklist

- [ ] VPC created successfully.
- [ ] Two Availability Zones configured.
- [ ] Two Public Subnets created.
- [ ] Two Private Subnets created.
- [ ] Internet Gateway configured.
- [ ] NAT Gateway configured.
- [ ] Frontend EC2 instance launched.
- [ ] Backend EC2 instance launched.
- [ ] Bastion Host created in a public subnet.
- [ ] SSH connectivity tested.
- [ ] RDS database created.
- [ ] RDS connectivity tested from backend.
- [ ] Backend packages installed.
- [ ] Python virtual environment configured.
- [ ] Backend systemd service started.
- [ ] Frontend packages installed.
- [ ] Nginx installed and configured.
- [ ] Nginx reverse proxy configured.
- [ ] Frontend files copied to Nginx directory.
- [ ] Target Group created.
- [ ] Application Load Balancer created.
- [ ] Environment variables configured.
- [ ] Amazon SES email identity verified.
- [ ] IAM policy created.
- [ ] IAM role attached to backend EC2.
- [ ] OTP email functionality tested.
- [ ] Application accessed through Load Balancer DNS.

---

## GitHub Repository

**Source Code:**

https://github.com/Divyans1h/aws-project-opt-authentication

---

## Technologies Used

- **Cloud Provider:** AWS
- **Networking:** VPC, Public Subnets, Private Subnets, NAT Gateway
- **Compute:** Amazon EC2
- **Database:** Amazon RDS (MySQL)
- **Load Balancing:** Application Load Balancer
- **Web Server:** Nginx
- **Backend:** Python, Flask
- **Email Service:** Amazon SES
- **Access Management:** AWS IAM
- **Operating System:** Amazon Linux

---

## Security Recommendations

1. Keep frontend and backend EC2 instances in private subnets.
2. Restrict SSH access to trusted IP addresses.
3. Allow backend port `5000` only from the frontend security group.
4. Allow RDS port `3306` only from the backend security group.
5. Keep the RDS database private.
6. Never upload `.pem` key files or `.env` credentials to GitHub.
7. Use IAM roles instead of storing AWS access keys on EC2.
8. Configure HTTPS using an SSL/TLS certificate for production deployments.
9. Consider AWS Systems Manager Session Manager as an alternative to a publicly accessible Bastion Host.
10. Restrict IAM policies to the specific SES resources and actions required by the application.

---

**Project:** AWS OTP Authentication

**Repository:** https://github.com/Divyans1h/aws-project-opt-authentication