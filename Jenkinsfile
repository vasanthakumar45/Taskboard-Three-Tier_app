pipeline {

  agent any

  environment {
    DOCKERHUB_USER  = "vasanth45"
    GITHUB_REPO     = "https://github.com/vasanthakumar45/Taskboard-Project.git"
    DOCKERHUB_CREDS = credentials("dockerhub-creds")
    APP_SERVER_IP   = credentials("app-server-ip")
    IMAGE_TAG       = "${env.BUILD_NUMBER}"
  }

  stages {

    stage("1. Checkout") {
      steps {
        git branch: "main",
            credentialsId: "github-creds",
            url: "${GITHUB_REPO}"
        echo "Code checked out — build #${IMAGE_TAG}"
      }
    }

    stage("2. Build Docker images") {
      parallel {
        stage("Frontend") {
          steps {
            dir("frontend") {
              sh "docker build -t ${DOCKERHUB_USER}/taskboard-frontend:${IMAGE_TAG} ."
              sh "docker tag ${DOCKERHUB_USER}/taskboard-frontend:${IMAGE_TAG} ${DOCKERHUB_USER}/taskboard-frontend:latest"
            }
          }
        }
        stage("Backend") {
          steps {
            dir("backend") {
              sh "docker build -t ${DOCKERHUB_USER}/taskboard-backend:${IMAGE_TAG} ."
              sh "docker tag ${DOCKERHUB_USER}/taskboard-backend:${IMAGE_TAG} ${DOCKERHUB_USER}/taskboard-backend:latest"
            }
          }
        }
      }
    }

    stage("3. Smoke test") {
      steps {
        sh """
          docker run --rm \
            -e DB_HOST=dummy \
            ${DOCKERHUB_USER}/taskboard-backend:${IMAGE_TAG} \
            node -e "console.log('Backend image OK')"
        """
      }
    }

    stage("4. Push to Docker Hub") {
      steps {
        sh "echo ${DOCKERHUB_CREDS_PSW} | docker login -u ${DOCKERHUB_CREDS_USR} --password-stdin"
        sh "docker push ${DOCKERHUB_USER}/taskboard-frontend:${IMAGE_TAG}"
        sh "docker push ${DOCKERHUB_USER}/taskboard-frontend:latest"
        sh "docker push ${DOCKERHUB_USER}/taskboard-backend:${IMAGE_TAG}"
        sh "docker push ${DOCKERHUB_USER}/taskboard-backend:latest"
      }
    }

    stage("5. Deploy to EC2") {
      steps {
        sshagent(["ec2-ssh-key"]) {
          sh """
            scp -o StrictHostKeyChecking=no \
              docker-compose.yml \
              ubuntu@${APP_SERVER_IP}:/home/ubuntu/taskboard/

            ssh -o StrictHostKeyChecking=no ubuntu@${APP_SERVER_IP} \
              'cd /home/ubuntu/taskboard && \
               sed -i "s/IMAGE_TAG=.*/IMAGE_TAG=${IMAGE_TAG}/" .env && \
               docker compose pull && \
               docker compose up -d --remove-orphans && \
               docker image prune -f && \
               echo "Deploy #${IMAGE_TAG} complete"'
          """
        }
      }
    }

    stage("6. Health check") {
      steps {
        sshagent(["ec2-ssh-key"]) {
          sh """
            ssh -o StrictHostKeyChecking=no ubuntu@${APP_SERVER_IP} \
              'sleep 5 && curl -sf http://localhost/api/health && echo "Health check passed"'
          """
        }
      }
    }

  }

  post {
    success {
      node("") {
        echo "Build #${IMAGE_TAG} deployed successfully."
      }
    }
    failure {
      node("") {
        echo "Pipeline failed. Check console output above."
      }
    }
    always {
      node("") {
        sh "docker logout || true"
        sh "docker rmi ${DOCKERHUB_USER}/taskboard-frontend:${IMAGE_TAG} || true"
        sh "docker rmi ${DOCKERHUB_USER}/taskboard-backend:${IMAGE_TAG}  || true"
      }
    }
  }
}