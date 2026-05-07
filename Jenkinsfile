pipeline {
    agent any

    // ── All sensitive values come from Jenkins Credentials, never hardcoded ──
    environment {
        // Docker Hub image names (set DOCKER_HUB_USER as a Jenkins env var or credential)
        BACKEND_IMAGE  = "${env.DOCKER_HUB_USER ?: 'devopsuser'}/devops-review-backend"
        FRONTEND_IMAGE = "${env.DOCKER_HUB_USER ?: 'devopsuser'}/devops-review-frontend"
        IMAGE_TAG      = "${env.BUILD_NUMBER}"
    }

    options {
        timeout(time: 30, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '10'))
        disableConcurrentBuilds()
    }

    stages {

        // ── 1. Checkout ──────────────────────────────────────────────────────
        stage('Checkout') {
            steps {
                checkout scm
                echo "Branch: ${env.GIT_BRANCH}  |  Commit: ${env.GIT_COMMIT?.take(8)}"
            }
        }

        // ── 2. Unit Tests ────────────────────────────────────────────────────
        stage('Test') {
            steps {
                sh './mvnw test --no-transfer-progress'
            }
            post {
                always {
                    junit allowEmptyResults: true, testResults: 'target/surefire-reports/*.xml'
                }
            }
        }

        // ── 3. Build JAR ─────────────────────────────────────────────────────
        stage('Build') {
            steps {
                sh './mvnw clean package -DskipTests --no-transfer-progress'
                archiveArtifacts artifacts: 'target/*.jar', fingerprint: true
            }
        }

        // ── 4. SonarQube Analysis ─────────────────────────────────────────────
        // Requires: Jenkins → Manage Jenkins → Configure System → SonarQube Servers
        //           Server name: "SonarQube"   URL: http://sonarqube:9000
        //           Auth token:  add "sonar-token" Secret Text credential
        stage('SonarQube Analysis') {
            steps {
                withSonarQubeEnv('SonarQube') {
                    withCredentials([string(credentialsId: 'sonar-token', variable: 'SONAR_TOKEN')]) {
                        sh '''
                        ./mvnw sonar:sonar --no-transfer-progress \
                          -Dsonar.projectKey=devops-review \
                          -Dsonar.projectName="DevOps Review Platform" \
                          -Dsonar.token=$SONAR_TOKEN
                        '''
                    }
                }
            }
        }

        // ── 5. Quality Gate ───────────────────────────────────────────────────
        stage('Quality Gate') {
            steps {
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        // ── 6. Build Docker Images ────────────────────────────────────────────
        stage('Build Docker Images') {
            steps {
                sh """
                docker build -t ${BACKEND_IMAGE}:${IMAGE_TAG}  -t ${BACKEND_IMAGE}:latest  .
                docker build -t ${FRONTEND_IMAGE}:${IMAGE_TAG} -t ${FRONTEND_IMAGE}:latest ./frontend
                """
            }
        }

        // ── 7. Push Docker Images ─────────────────────────────────────────────
        // Requires: Jenkins credential ID "docker-hub-credentials" (Username/Password)
        stage('Push Docker Images') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'docker-hub-credentials',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS'
                )]) {
                    sh '''
                    echo "$DOCKER_PASS" | docker login -u "$DOCKER_USER" --password-stdin
                    docker push ''' + BACKEND_IMAGE  + ''':''' + IMAGE_TAG + '''
                    docker push ''' + BACKEND_IMAGE  + ''':latest
                    docker push ''' + FRONTEND_IMAGE + ''':''' + IMAGE_TAG + '''
                    docker push ''' + FRONTEND_IMAGE + ''':latest
                    docker logout
                    '''
                }
            }
        }

        // ── 8. Deploy with Ansible ────────────────────────────────────────────
        // Requires: Jenkins credential ID "ansible-vault-pass" (Secret Text)
        //           Ansible installed on the Jenkins agent
        stage('Deploy with Ansible') {
            steps {
                withCredentials([
                    string(credentialsId: 'ansible-vault-pass', variable: 'VAULT_PASS'),
                    string(credentialsId: 'github-token',       variable: 'GITHUB_TOKEN'),
                    string(credentialsId: 'sonar-token',        variable: 'SONAR_TOKEN')
                ]) {
                    sh '''
                    printf '%s' "$VAULT_PASS" > /tmp/.vault_pass
                    chmod 600 /tmp/.vault_pass

                    ansible-playbook ansible/deploy.yml \
                      -i ansible/inventory.ini \
                      --vault-password-file /tmp/.vault_pass \
                      -e "image_tag=${IMAGE_TAG}" \
                      -e "github_token=${GITHUB_TOKEN}" \
                      -e "sonar_token=${SONAR_TOKEN}"

                    rm -f /tmp/.vault_pass
                    '''
                }
            }
        }
    }

    post {
        success {
            echo "Pipeline SUCCESS — build #${env.BUILD_NUMBER} deployed."
        }
        failure {
            echo "Pipeline FAILED — check stage logs above."
        }
        always {
            cleanWs()
        }
    }
}
