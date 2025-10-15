const Configstore = require('configstore').default;
const path = require('path');
const fs = require('fs-extra');

class ConfigManager {
    constructor() {
        this.config = new Configstore('firebase-cli-plus', {
            currentProject: null,
            projects: {}
        });
        this.credentialsDir = path.join(this.config.path, '..', 'firebase-cli-plus', 'credentials');
        
        // Ensure credentials directory exists
        fs.ensureDirSync(this.credentialsDir);
    }

    getCurrentProject() {
        const currentProjectName = this.config.get('currentProject');
        if (!currentProjectName) return null;
        
        const project = this.config.get(`projects.${currentProjectName}`);
        return project || null;
    }

    setCurrentProject(projectName) {
        this.config.set('currentProject', projectName);
    }

    addProject(projectData) {
        this.config.set(`projects.${projectData.name}`, projectData);
        
        // If this is the first project, set it as current
        if (!this.config.get('currentProject')) {
            this.setCurrentProject(projectData.name);
        }
    }

    getProject(projectName) {
        return this.config.get(`projects.${projectName}`);
    }

    getAllProjects() {
        return this.config.get('projects') || {};
    }

    getProjects() {
        const projectsObj = this.getAllProjects();
        return Object.values(projectsObj);
    }

    removeProject(projectName) {
        // Remove service account file if it exists
        const project = this.getProject(projectName);
        if (project && project.serviceAccountPath) {
            try {
                fs.removeSync(project.serviceAccountPath);
            } catch (error) {
                // Ignore if file doesn't exist
            }
        }

        // Remove from config
        this.config.delete(`projects.${projectName}`);
        
        // If this was the current project, clear current
        if (this.config.get('currentProject') === projectName) {
            const remainingProjects = Object.keys(this.getAllProjects());
            this.config.set('currentProject', remainingProjects.length > 0 ? remainingProjects[0] : null);
        }
    }

    projectExists(projectName) {
        return !!this.getProject(projectName);
    }

    copyServiceAccountKey(sourcePath, projectName) {
        const fileName = `${projectName}.json`;
        const destinationPath = path.join(this.credentialsDir, fileName);
        
        try {
            fs.copySync(sourcePath, destinationPath);
            return destinationPath;
        } catch (error) {
            throw new Error(`Failed to copy service account key: ${error.message}`);
        }
    }

    validateServiceAccount(servicePath) {
        try {
            const serviceAccount = require(servicePath);
            
            if (!serviceAccount.project_id || !serviceAccount.private_key || !serviceAccount.client_email) {
                throw new Error('Invalid service account key format');
            }
            
            return serviceAccount;
        } catch (error) {
            throw new Error(`Invalid service account file: ${error.message}`);
        }
    }

    clearAll() {
        // Remove all credential files
        try {
            fs.removeSync(this.credentialsDir);
        } catch (error) {
            // Ignore if directory doesn't exist
        }
        
        // Clear config
        this.config.clear();
    }

    hasAnyProjects() {
        const projects = this.getAllProjects();
        return Object.keys(projects).length > 0;
    }

    generateDatabaseUrl(projectId) {
        return `https://${projectId}-default-rtdb.firebaseio.com/`;
    }
}

module.exports = ConfigManager;
