package br.com.zuvvi;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.library.dependencies.SlicesRuleDefinition;
import org.junit.jupiter.api.Test;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

class ModularArchitectureTest {

    private static final JavaClasses CLASSES = new ClassFileImporter()
            .withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_TESTS)
            .importPackages("br.com.zuvvi");

    @Test
    void modulesShouldBeFreeOfCycles() {
        SlicesRuleDefinition.slices()
                .matching("br.com.zuvvi.(*)..")
                .should().beFreeOfCycles()
                .allowEmptyShould(true)
                .check(CLASSES);
    }

    @Test
    void sharedPackageShouldNotDependOnDomainModules() {
        noClasses()
                .that().resideInAPackage("br.com.zuvvi.shared..")
                .should().dependOnClassesThat().resideInAnyPackage(
                        "br.com.zuvvi.identidade..",
                        "br.com.zuvvi.estoque..",
                        "br.com.zuvvi.marketplace..",
                        "br.com.zuvvi.leads_crm..",
                        "br.com.zuvvi.billing..",
                        "br.com.zuvvi.representantes..",
                        "br.com.zuvvi.ia..",
                        "br.com.zuvvi.auditoria.."
                )
                .allowEmptyShould(true)
                .check(CLASSES);
    }
}
